import type { Repository } from './repository';
import { LocalRepository } from './local-repository';

export const SUPABASE_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** Picks Supabase when configured, otherwise localStorage demo mode. */
export async function createRepository(): Promise<Repository> {
  if (SUPABASE_CONFIGURED) {
    try {
      const [{ createClient }, { SupabaseRepository }] = await Promise.all([import('@supabase/supabase-js'), import('./supabase-repository')]);
      const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string);
      const repo = new SupabaseRepository(sb);
      await repo.load(); // verify connectivity/auth once; fall back to local if it fails
      return repo;
    } catch (e) {
      console.warn('[FreshMind] Supabase unavailable, falling back to local demo storage.', e);
    }
  }
  return new LocalRepository();
}
