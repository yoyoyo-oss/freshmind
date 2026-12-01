import type { Ingredient, IngredientInput } from '@/types/ingredient';
import type { InventoryLog, Snapshot, UserPreferences, UserProfile } from '@/types/inventory';
import { findCatalog } from '@/lib/data/catalog';
import { addDays, diffDays, isoDaysAgo, todayStr } from '@/lib/utils/date';
import { makeLog } from '@/lib/services/inventory-service';
import { uid } from '@/lib/utils/cn';

export const DEMO_USER_ID = 'demo-user';

interface SeedRow { name: string; quantity: number; unit: IngredientInput['unit']; boughtAgo: number; expiresIn: number; estimated: boolean }

/** Ten demo ingredients; some are deliberately close to expiry (milk, tomatoes, spinach). */
const SEED: SeedRow[] = [
  { name: 'Tomato', quantity: 4, unit: 'pieces', boughtAgo: 5, expiresIn: 2, estimated: true },
  { name: 'Eggs', quantity: 6, unit: 'pieces', boughtAgo: 4, expiresIn: 14, estimated: false },
  { name: 'Milk', quantity: 1, unit: 'bottles', boughtAgo: 6, expiresIn: 1, estimated: false },
  { name: 'Carrot', quantity: 3, unit: 'pieces', boughtAgo: 6, expiresIn: 12, estimated: true },
  { name: 'Broccoli', quantity: 2, unit: 'pieces', boughtAgo: 3, expiresIn: 4, estimated: true },
  { name: 'Spinach', quantity: 1, unit: 'packs', boughtAgo: 2, expiresIn: 3, estimated: true },
  { name: 'Cheese', quantity: 1, unit: 'packs', boughtAgo: 8, expiresIn: 25, estimated: false },
  { name: 'Bell Pepper', quantity: 2, unit: 'pieces', boughtAgo: 3, expiresIn: 6, estimated: true },
  { name: 'Potato', quantity: 3, unit: 'pieces', boughtAgo: 7, expiresIn: 20, estimated: true },
  { name: 'Mushroom', quantity: 1, unit: 'packs', boughtAgo: 2, expiresIn: 5, estimated: true },
];

// [daysAgo, name, quantity, unit, wasExpiring]
const USED: [number, string, number, IngredientInput['unit'], boolean][] = [
  [1, 'Spinach', 0.5, 'packs', true], [2, 'Eggs', 3, 'pieces', false], [3, 'Milk', 0.5, 'bottles', true], [4, 'Tomato', 2, 'pieces', true],
  [5, 'Carrot', 2, 'pieces', false], [6, 'Chicken', 1, 'packs', true], [8, 'Broccoli', 1, 'pieces', false], [9, 'Bell Pepper', 2, 'pieces', true],
  [10, 'Potato', 3, 'pieces', false], [12, 'Mushroom', 1, 'packs', true], [13, 'Eggs', 4, 'pieces', false], [15, 'Cucumber', 2, 'pieces', true],
  [16, 'Yogurt', 1, 'packs', false], [19, 'Tomato', 3, 'pieces', true], [22, 'Cheese', 0.5, 'packs', false], [24, 'Spinach', 1, 'packs', true],
  [27, 'Milk', 1, 'bottles', false], [30, 'Carrot', 3, 'pieces', false], [34, 'Chicken', 1, 'packs', false], [38, 'Eggs', 6, 'pieces', false],
  [41, 'Bread', 6, 'pieces', true], [45, 'Tomato', 2, 'pieces', false], [52, 'Onion', 2, 'pieces', false], [58, 'Broccoli', 2, 'pieces', true],
];
const EXPIRED: [number, string, number, IngredientInput['unit']][] = [
  [7, 'Lettuce', 1, 'pieces'], [21, 'Yogurt', 1, 'packs'], [33, 'Bread', 4, 'pieces'], [47, 'Cucumber', 1, 'pieces'],
  [62, 'Strawberry', 1, 'packs'], [79, 'Milk', 1, 'bottles'], [96, 'Spinach', 1, 'packs'], [112, 'Tomato', 3, 'pieces'],
];

export function buildProfile(now: Date = new Date()): UserProfile {
  return { id: DEMO_USER_ID, email: 'alex@freshmind.app', name: 'Alex', avatar_url: null, created_at: now.toISOString() };
}
export function buildPreferences(userId: string = DEMO_USER_ID): UserPreferences {
  return { id: uid(), user_id: userId, dietary_preferences: [], allergies: [], favorite_categories: [], cooking_time_preference: 'any' };
}

export function buildSeedIngredients(userId: string = DEMO_USER_ID, now: Date = new Date()): Ingredient[] {
  const today = todayStr(now);
  return SEED.map((r, idx) => {
    const cat = findCatalog(r.name)!;
    const ts = new Date(now.getTime() - (SEED.length - idx) * 60_000).toISOString();
    return {
      id: uid(), user_id: userId, name: cat.name, category: cat.category, quantity: r.quantity, unit: r.unit,
      purchase_date: addDays(today, -r.boughtAgo), expiry_date: addDays(today, r.expiresIn), expiry_is_estimated: r.estimated,
      storage_location: cat.storage, image_url: null, confidence: null, created_at: ts, updated_at: ts,
    };
  });
}

/** Sample history (flagged is_demo) so Insights has something to show on first run. */
export function buildSeedLogs(ingredients: Ingredient[], userId: string = DEMO_USER_ID, now: Date = new Date()): InventoryLog[] {
  const logs: InventoryLog[] = [];
  const fake = (name: string, unit: IngredientInput['unit']) => {
    const c = findCatalog(name)!;
    return { id: uid(), name: c.name, category: c.category, unit, expiry_date: todayStr(now) };
  };
  for (const [d, name, q, unit, exp] of USED) {
    logs.push(makeLog({ userId, item: fake(name, unit), action: 'used', quantity: q, now, wasExpiring: exp, isDemo: true, createdAt: isoDaysAgo(d, now) }));
  }
  for (const [d, name, q, unit] of EXPIRED) {
    logs.push(makeLog({ userId, item: fake(name, unit), action: 'expired', quantity: q, now, isDemo: true, createdAt: isoDaysAgo(d, now) }));
  }
  for (const ing of ingredients) {
    logs.push(makeLog({ userId, item: ing, action: 'added', quantity: ing.quantity, now, isDemo: true, createdAt: isoDaysAgo(Math.max(0, diffDays(ing.purchase_date, todayStr(now))), now) }));
  }
  return logs.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function buildDemoSnapshot(now: Date = new Date()): Snapshot {
  const profile = buildProfile(now);
  const ingredients = buildSeedIngredients(profile.id, now);
  return { profile, preferences: buildPreferences(profile.id), ingredients, logs: buildSeedLogs(ingredients, profile.id, now), scans: [] };
}
