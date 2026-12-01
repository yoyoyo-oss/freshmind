import type { SupabaseClient } from '@supabase/supabase-js';
import type { Ingredient } from '@/types/ingredient';
import type { InventoryLog, ScanSession, Snapshot, UserPreferences, UserProfile } from '@/types/inventory';
import { buildPreferences, buildSeedIngredients, buildSeedLogs } from '@/lib/data/demo';
import type { Op, Repository } from './repository';

/**
 * Supabase persistence. Uses anonymous auth so every browser gets its own `auth.uid()` and
 * Row Level Security (supabase/schema.sql) isolates rows by user_id. Only the public anon key is
 * used in the browser — the service-role key never leaves the server.
 *
 * Enable "Anonymous sign-ins" in Supabase → Authentication → Providers.
 */
export class SupabaseRepository implements Repository {
  readonly mode = 'supabase' as const;
  private userId = '';
  constructor(private sb: SupabaseClient) {}

  private async ensureUser(): Promise<string> {
    if (this.userId) return this.userId;
    const { data: sess } = await this.sb.auth.getSession();
    let uid = sess.session?.user.id;
    if (!uid) {
      const { data, error } = await this.sb.auth.signInAnonymously();
      if (error || !data.user) throw new Error(error?.message ?? 'Supabase sign-in failed');
      uid = data.user.id;
    }
    this.userId = uid;
    return uid;
  }

  async load(): Promise<Snapshot> {
    const uid = await this.ensureUser();
    const { data: u, error: ue } = await this.sb.from('users').select('*').eq('id', uid).maybeSingle();
    if (ue) throw new Error(ue.message);
    if (!u) {
      // first run → create profile, preferences and demo data
      const now = new Date();
      const profile: UserProfile = { id: uid, email: 'alex@freshmind.app', name: 'Alex', avatar_url: null, created_at: now.toISOString() };
      const preferences = buildPreferences(uid);
      const ingredients = buildSeedIngredients(uid, now);
      const logs = buildSeedLogs(ingredients, uid, now);
      await this.replaceAll({ profile, preferences, ingredients, logs, scans: [] });
      return { profile, preferences, ingredients, logs, scans: [] };
    }
    const [ing, logs, prefs, scans] = await Promise.all([
      this.sb.from('ingredients').select('*').eq('user_id', uid),
      this.sb.from('inventory_logs').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(2000),
      this.sb.from('user_preferences').select('*').eq('user_id', uid).maybeSingle(),
      this.sb.from('scan_sessions').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(50),
    ]);
    for (const r of [ing, logs, prefs, scans]) if (r.error) throw new Error(r.error.message);
    return {
      profile: u as UserProfile,
      preferences: (prefs.data as UserPreferences | null) ?? buildPreferences(uid),
      ingredients: (ing.data ?? []).map((r) => ({ ...r, quantity: Number(r.quantity), confidence: r.confidence === null ? null : Number(r.confidence) })) as Ingredient[],
      logs: (logs.data ?? []).map((r) => ({ ...r, quantity_changed: Number(r.quantity_changed), value_usd: Number(r.value_usd) })) as InventoryLog[],
      scans: (scans.data ?? []) as ScanSession[],
    };
  }

  async apply(ops: Op[]): Promise<void> {
    const uid = await this.ensureUser();
    for (const op of ops) {
      let err: { message: string } | null = null;
      switch (op.type) {
        case 'upsertIngredients':
          ({ error: err } = await this.sb.from('ingredients').upsert(op.items.map((i) => ({ ...i, user_id: uid }))));
          break;
        case 'deleteIngredients':
          ({ error: err } = await this.sb.from('ingredients').delete().in('id', op.ids).eq('user_id', uid));
          break;
        case 'insertLogs':
          ({ error: err } = await this.sb.from('inventory_logs').insert(op.logs.map((l) => ({ ...l, user_id: uid }))));
          break;
        case 'savePreferences':
          ({ error: err } = await this.sb.from('user_preferences').upsert({ ...op.prefs, user_id: uid }, { onConflict: 'user_id' }));
          break;
        case 'saveProfile':
          ({ error: err } = await this.sb.from('users').upsert({ ...op.profile, id: uid }));
          break;
        case 'insertScan': {
          let image_url: string | null = null;
          if (op.imageBlob) {
            const path = `${uid}/${op.scan.id}.jpg`;
            const up = await this.sb.storage.from('scan-images').upload(path, op.imageBlob, { contentType: 'image/jpeg', upsert: true });
            if (!up.error) image_url = path;
          }
          ({ error: err } = await this.sb.from('scan_sessions').insert({ ...op.scan, user_id: uid, image_url }));
          break;
        }
      }
      if (err) throw new Error(err.message);
    }
  }

  async replaceAll(s: Snapshot): Promise<void> {
    const uid = await this.ensureUser();
    const wipe = await Promise.all([
      this.sb.from('inventory_logs').delete().eq('user_id', uid),
      this.sb.from('ingredients').delete().eq('user_id', uid),
      this.sb.from('scan_sessions').delete().eq('user_id', uid),
    ]);
    for (const w of wipe) if (w.error) throw new Error(w.error.message);
    const rows = <T extends object>(arr: T[]) => arr.map((r) => ({ ...r, user_id: uid }));
    const steps = [
      this.sb.from('users').upsert({ ...s.profile, id: uid }),
    ];
    for (const st of await Promise.all(steps)) if (st.error) throw new Error(st.error.message);
    const more = await Promise.all([
      this.sb.from('user_preferences').upsert({ ...s.preferences, user_id: uid }, { onConflict: 'user_id' }),
      s.ingredients.length ? this.sb.from('ingredients').insert(rows(s.ingredients)) : Promise.resolve({ error: null }),
      s.logs.length ? this.sb.from('inventory_logs').insert(rows(s.logs)) : Promise.resolve({ error: null }),
    ]);
    for (const m of more) if (m.error) throw new Error(m.error.message);
  }
}
