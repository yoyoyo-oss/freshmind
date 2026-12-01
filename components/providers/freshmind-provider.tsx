'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Ingredient, IngredientInput } from '@/types/ingredient';
import type { InventoryLog, ScanSession, Snapshot, UserPreferences, UserProfile } from '@/types/inventory';
import type { Recipe } from '@/types/recipe';
import { createRepository } from '@/lib/database';
import type { Op, Repository } from '@/lib/database/repository';
import { buildDemoSnapshot } from '@/lib/data/demo';
import { createIngredient, makeLog, planConsumption, validateIngredientInput } from '@/lib/services/inventory-service';
import { planCooking, type CookPlan } from '@/lib/services/recipe-service';
import { sameIngredient } from '@/lib/data/catalog';
import { round4 } from '@/lib/utils/units';
import { uid } from '@/lib/utils/cn';
import { daysUntil } from '@/lib/utils/date';
import { useToast } from '@/components/ui/toast';

interface State extends Snapshot { ready: boolean; mode: 'local' | 'supabase' | null }

export interface Result { ok: boolean; error?: string }

export interface FreshMindStore extends State {
  addIngredient(input: IngredientInput): Promise<Result>;
  addMany(inputs: IngredientInput[], scan?: { recognized: ScanSession['recognized_items']; image?: Blob | null }): Promise<Result>;
  updateIngredient(id: string, patch: Partial<IngredientInput>): Promise<Result>;
  adjustQuantity(id: string, delta: number): Promise<Result>;
  markUsed(id: string, amount: number): Promise<Result>;
  deleteIngredient(id: string): Promise<Result>;
  discardExpired(id: string): Promise<Result>;
  cookRecipe(recipe: Recipe): Promise<Result & { plan?: CookPlan }>;
  savePreferences(p: Partial<UserPreferences>): Promise<Result>;
  saveProfile(p: Partial<UserProfile>): Promise<Result>;
  resetDemo(): Promise<Result>;
  clearAll(): Promise<Result>;
}

const Ctx = createContext<FreshMindStore | null>(null);
const EMPTY: State = {
  ready: false, mode: null,
  profile: { id: '', email: '', name: 'Alex', avatar_url: null, created_at: '' },
  preferences: { id: '', user_id: '', dietary_preferences: [], allergies: [], favorite_categories: [], cooking_time_preference: 'any' },
  ingredients: [], logs: [], scans: [],
};

export function FreshMindProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [state, setState] = useState<State>(EMPTY);
  const stateRef = useRef<State>(EMPTY);
  const repoRef = useRef<Repository | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const repo = await createRepository();
        const snap = await repo.load();
        if (cancelled) return;
        repoRef.current = repo;
        const next: State = { ...snap, ready: true, mode: repo.mode };
        stateRef.current = next;
        setState(next);
      } catch (e) {
        console.error(e);
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'Failed to load your fridge');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (loadError) throw new Error(loadError); // surfaced by the error boundary

  /** Optimistic update with rollback if persistence fails. */
  const mutate = useCallback(async (producer: (s: State) => { next: State; ops: Op[] } | { error: string }): Promise<Result> => {
    const prev = stateRef.current;
    const res = producer(prev);
    if ('error' in res) return { ok: false, error: res.error };
    stateRef.current = res.next;
    setState(res.next);
    try {
      await repoRef.current!.apply(res.ops);
      return { ok: true };
    } catch (e) {
      stateRef.current = prev;
      setState(prev);
      const msg = e instanceof Error ? e.message : 'Could not save changes';
      toast.error('Could not save your changes', `${msg}. Your fridge was restored.`);
      return { ok: false, error: msg };
    }
  }, [toast]);

  const userId = () => stateRef.current.profile.id;

  const store = useMemo<FreshMindStore>(() => ({
    ...state,

    addIngredient: (input) => mutate((s) => {
      const errs = validateIngredientInput(input);
      if (Object.keys(errs).length) return { error: Object.values(errs)[0] as string };
      const item = createIngredient(input, userId());
      const log = makeLog({ userId: userId(), item, action: 'added', quantity: item.quantity });
      return { next: { ...s, ingredients: [...s.ingredients, item], logs: [log, ...s.logs] }, ops: [{ type: 'upsertIngredients', items: [item] }, { type: 'insertLogs', logs: [log] }] };
    }),

    addMany: (inputs, scan) => mutate((s) => {
      for (const i of inputs) {
        const errs = validateIngredientInput(i);
        if (Object.keys(errs).length) return { error: `${i.name || 'An item'}: ${Object.values(errs)[0]}` };
      }
      const items = inputs.map((i) => createIngredient(i, userId()));
      const logs = items.map((it) => makeLog({ userId: userId(), item: it, action: 'added', quantity: it.quantity }));
      const ops: Op[] = [{ type: 'upsertIngredients', items }, { type: 'insertLogs', logs }];
      const scans = [...s.scans];
      if (scan) {
        const session: ScanSession = { id: uid(), user_id: userId(), image_url: null, status: 'saved', recognized_items: scan.recognized, created_at: new Date().toISOString() };
        scans.unshift(session);
        ops.push({ type: 'insertScan', scan: session, imageBlob: scan.image ?? null });
      }
      return { next: { ...s, ingredients: [...s.ingredients, ...items], logs: [...logs, ...s.logs], scans }, ops };
    }),

    updateIngredient: (id, patch) => mutate((s) => {
      const cur = s.ingredients.find((i) => i.id === id);
      if (!cur) return { error: 'Ingredient not found' };
      const merged: Ingredient = { ...cur, ...patch, updated_at: new Date().toISOString() };
      const errs = validateIngredientInput(merged);
      if (Object.keys(errs).length) return { error: Object.values(errs)[0] as string };
      merged.quantity = round4(merged.quantity);
      const logs: InventoryLog[] = [];
      if (patch.quantity !== undefined && patch.quantity !== cur.quantity) {
        logs.push(makeLog({ userId: userId(), item: merged, action: 'adjusted', quantity: Math.abs(merged.quantity - cur.quantity) }));
      }
      const ops: Op[] = [{ type: 'upsertIngredients', items: [merged] }];
      if (logs.length) ops.push({ type: 'insertLogs', logs });
      return { next: { ...s, ingredients: s.ingredients.map((i) => (i.id === id ? merged : i)), logs: [...logs, ...s.logs] }, ops };
    }),

    adjustQuantity: (id, delta) => mutate((s) => {
      const cur = s.ingredients.find((i) => i.id === id);
      if (!cur) return { error: 'Ingredient not found' };
      const q = round4(cur.quantity + delta);
      if (q < 0) return { error: 'Quantity cannot go below zero' };
      const log = makeLog({ userId: userId(), item: cur, action: 'adjusted', quantity: Math.abs(delta) });
      if (q <= 0.0001) {
        return { next: { ...s, ingredients: s.ingredients.filter((i) => i.id !== id), logs: [log, ...s.logs] }, ops: [{ type: 'deleteIngredients', ids: [id] }, { type: 'insertLogs', logs: [log] }] };
      }
      const upd = { ...cur, quantity: q, updated_at: new Date().toISOString() };
      return { next: { ...s, ingredients: s.ingredients.map((i) => (i.id === id ? upd : i)), logs: [log, ...s.logs] }, ops: [{ type: 'upsertIngredients', items: [upd] }, { type: 'insertLogs', logs: [log] }] };
    }),

    markUsed: (id, amount) => mutate((s) => {
      const cur = s.ingredients.find((i) => i.id === id);
      if (!cur) return { error: 'Ingredient not found' };
      if (!(amount > 0)) return { error: 'Enter an amount greater than 0' };
      if (amount > cur.quantity + 1e-9) return { error: `You only have ${cur.quantity} left` };
      const remaining = round4(cur.quantity - amount);
      const log = makeLog({ userId: userId(), item: cur, action: 'used', quantity: amount });
      if (remaining <= 0.0001) {
        return { next: { ...s, ingredients: s.ingredients.filter((i) => i.id !== id), logs: [log, ...s.logs] }, ops: [{ type: 'deleteIngredients', ids: [id] }, { type: 'insertLogs', logs: [log] }] };
      }
      const upd = { ...cur, quantity: remaining, updated_at: new Date().toISOString() };
      return { next: { ...s, ingredients: s.ingredients.map((i) => (i.id === id ? upd : i)), logs: [log, ...s.logs] }, ops: [{ type: 'upsertIngredients', items: [upd] }, { type: 'insertLogs', logs: [log] }] };
    }),

    deleteIngredient: (id) => mutate((s) => {
      const cur = s.ingredients.find((i) => i.id === id);
      if (!cur) return { error: 'Ingredient not found' };
      const log = makeLog({ userId: userId(), item: cur, action: 'deleted', quantity: cur.quantity });
      return { next: { ...s, ingredients: s.ingredients.filter((i) => i.id !== id), logs: [log, ...s.logs] }, ops: [{ type: 'deleteIngredients', ids: [id] }, { type: 'insertLogs', logs: [log] }] };
    }),

    discardExpired: (id) => mutate((s) => {
      const cur = s.ingredients.find((i) => i.id === id);
      if (!cur) return { error: 'Ingredient not found' };
      const log = makeLog({ userId: userId(), item: cur, action: 'expired', quantity: cur.quantity });
      return { next: { ...s, ingredients: s.ingredients.filter((i) => i.id !== id), logs: [log, ...s.logs] }, ops: [{ type: 'deleteIngredients', ids: [id] }, { type: 'insertLogs', logs: [log] }] };
    }),

    cookRecipe: async (recipe) => {
      let plan: CookPlan | undefined;
      const res = await mutate((s) => {
        const now = new Date();
        plan = planCooking(recipe, s.ingredients, now);
        if (plan.deductions.length === 0) return { error: 'None of the ingredients are available to deduct' };
        let ingredients = s.ingredients;
        const logs: InventoryLog[] = [];
        const upserts: Ingredient[] = [];
        const removed: string[] = [];
        for (const d of plan.deductions) {
          const cur = ingredients.find((i) => i.id === d.id);
          if (!cur) continue;
          const wasExpiring = daysUntil(cur.expiry_date, now) <= 3;
          logs.push(makeLog({ userId: userId(), item: cur, action: 'used', quantity: d.amount, recipeId: recipe.id, wasExpiring, now }));
          if (d.remaining <= 0.0001) { removed.push(cur.id); ingredients = ingredients.filter((i) => i.id !== cur.id); }
          else {
            const upd = { ...cur, quantity: d.remaining, updated_at: now.toISOString() };
            upserts.push(upd);
            ingredients = ingredients.map((i) => (i.id === cur.id ? upd : i));
          }
        }
        const ops: Op[] = [];
        if (upserts.length) ops.push({ type: 'upsertIngredients', items: upserts });
        if (removed.length) ops.push({ type: 'deleteIngredients', ids: removed });
        ops.push({ type: 'insertLogs', logs });
        return { next: { ...s, ingredients, logs: [...logs, ...s.logs] }, ops };
      });
      return { ...res, plan };
    },

    savePreferences: (p) => mutate((s) => {
      const prefs = { ...s.preferences, ...p };
      return { next: { ...s, preferences: prefs }, ops: [{ type: 'savePreferences', prefs }] };
    }),
    saveProfile: (p) => mutate((s) => {
      const profile = { ...s.profile, ...p };
      if (!profile.name.trim()) return { error: 'Name cannot be empty' };
      return { next: { ...s, profile }, ops: [{ type: 'saveProfile', profile }] };
    }),

    resetDemo: async () => {
      const prev = stateRef.current;
      try {
        const snap = buildDemoSnapshot();
        const uid = prev.profile.id || snap.profile.id;
        snap.profile = { ...snap.profile, id: uid };
        snap.preferences = { ...snap.preferences, user_id: uid };
        snap.ingredients = snap.ingredients.map((i) => ({ ...i, user_id: uid }));
        snap.logs = snap.logs.map((l) => ({ ...l, user_id: uid }));
        await repoRef.current!.replaceAll(snap);
        const next: State = { ...snap, ready: true, mode: prev.mode };
        stateRef.current = next; setState(next);
        return { ok: true };
      } catch (e) { return { ok: false, error: e instanceof Error ? e.message : 'Reset failed' }; }
    },
    clearAll: async () => {
      const prev = stateRef.current;
      try {
        const snap: Snapshot = { profile: prev.profile, preferences: prev.preferences, ingredients: [], logs: [], scans: [] };
        await repoRef.current!.replaceAll(snap);
        const next: State = { ...snap, ready: true, mode: prev.mode };
        stateRef.current = next; setState(next);
        return { ok: true };
      } catch (e) { return { ok: false, error: e instanceof Error ? e.message : 'Clear failed' }; }
    },
  }), [state, mutate]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useFreshMind(): FreshMindStore {
  const c = useContext(Ctx);
  if (!c) throw new Error('useFreshMind must be used inside FreshMindProvider');
  return c;
}

export { planConsumption, sameIngredient };
