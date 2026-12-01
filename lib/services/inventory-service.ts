import type { Ingredient, IngredientInput, Unit } from '@/types/ingredient';
import { CATEGORIES, STORAGE_LOCATIONS, UNITS } from '@/types/ingredient';
import type { InventoryAction, InventoryLog } from '@/types/inventory';
import { findCatalog } from '@/lib/data/catalog';
import { convertQty, round4, toGrams } from '@/lib/utils/units';
import { daysUntil, isValidDateStr, todayStr } from '@/lib/utils/date';
import { uid } from '@/lib/utils/cn';

export type FieldErrors = Partial<Record<keyof IngredientInput, string>>;

export function validateIngredientInput(i: Partial<IngredientInput>, now: Date = new Date()): FieldErrors {
  const e: FieldErrors = {};
  const name = (i.name ?? '').trim();
  if (!name) e.name = 'Please enter a name';
  else if (name.length > 60) e.name = 'Name is too long (max 60 characters)';
  const q = Number(i.quantity);
  if (i.quantity === undefined || i.quantity === null || Number.isNaN(q)) e.quantity = 'Enter a number';
  else if (!(q > 0)) e.quantity = 'Quantity must be greater than 0';
  else if (q > 100000) e.quantity = 'Quantity is too large';
  if (!i.unit || !UNITS.includes(i.unit)) e.unit = 'Choose a unit';
  if (!i.category || !CATEGORIES.includes(i.category)) e.category = 'Choose a category';
  if (!i.storage_location || !STORAGE_LOCATIONS.includes(i.storage_location)) e.storage_location = 'Choose a storage location';
  if (!i.purchase_date || !isValidDateStr(i.purchase_date)) e.purchase_date = 'Enter a valid date';
  else if (i.purchase_date > todayStr(now)) e.purchase_date = 'Purchase date cannot be in the future';
  if (!i.expiry_date || !isValidDateStr(i.expiry_date)) e.expiry_date = 'Enter a valid date';
  else if (i.purchase_date && isValidDateStr(i.purchase_date) && i.expiry_date < i.purchase_date) e.expiry_date = 'Expiry cannot be before the purchase date';
  return e;
}

export function createIngredient(input: IngredientInput, userId: string, now: Date = new Date()): Ingredient {
  const ts = now.toISOString();
  return {
    ...input,
    name: input.name.trim(),
    quantity: round4(input.quantity),
    id: uid(),
    user_id: userId,
    created_at: ts,
    updated_at: ts,
  };
}

export interface Deduction {
  id: string;
  name: string;
  unit: Unit;
  amount: number; // in the item's own unit
  remaining: number;
  daysLeft: number;
}

export interface ConsumptionPlan {
  deductions: Deduction[];
  consumed: number; // in the requested unit
  shortage: number; // in the requested unit, never negative
}

/**
 * First-expired-first-out consumption plan across all non-expired batches of one ingredient.
 * Pure: never mutates, never produces a negative remaining quantity.
 */
export function planConsumption(items: Ingredient[], name: string, qty: number, unit: Unit, now: Date = new Date(), sameName: (a: string, b: string) => boolean): ConsumptionPlan {
  const batches = items
    .filter((i) => sameName(i.name, name) && daysUntil(i.expiry_date, now) >= 0 && i.quantity > 0)
    .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));
  let remainingNeed = qty;
  const deductions: Deduction[] = [];
  for (const b of batches) {
    if (remainingNeed <= 1e-9) break;
    const batchInReqUnit = convertQty(b.name, b.quantity, b.unit, unit);
    const takeReq = Math.min(batchInReqUnit, remainingNeed);
    const takeOwn = Math.min(b.quantity, round4(convertQty(b.name, takeReq, unit, b.unit)));
    if (takeOwn <= 0) continue;
    const remaining = round4(Math.max(0, b.quantity - takeOwn));
    deductions.push({ id: b.id, name: b.name, unit: b.unit, amount: round4(takeOwn), remaining: remaining < 0.0001 ? 0 : remaining, daysLeft: daysUntil(b.expiry_date, now) });
    remainingNeed = round4(remainingNeed - takeReq);
  }
  const shortage = remainingNeed < 0.0001 ? 0 : round4(remainingNeed);
  return { deductions, consumed: round4(qty - shortage), shortage };
}

export function makeLog(args: {
  userId: string;
  item: Pick<Ingredient, 'id' | 'name' | 'category' | 'unit' | 'expiry_date'>;
  action: InventoryAction;
  quantity: number;
  now?: Date;
  recipeId?: string | null;
  isDemo?: boolean;
  wasExpiring?: boolean;
  createdAt?: string;
}): InventoryLog {
  const now = args.now ?? new Date();
  const grams = toGrams(args.item.name, args.quantity, args.item.unit);
  const price = findCatalog(args.item.name)?.usdPerKg ?? 3;
  const expiring = args.wasExpiring ?? (daysUntil(args.item.expiry_date, now) <= 3);
  return {
    id: uid(),
    user_id: args.userId,
    ingredient_id: args.item.id,
    ingredient_name: args.item.name,
    category: args.item.category,
    unit: args.item.unit,
    action: args.action,
    quantity_changed: round4(args.quantity),
    weight_g: Math.round(grams),
    value_usd: Math.round((grams / 1000) * price * 100) / 100,
    was_expiring: args.action === 'used' ? expiring : false,
    recipe_id: args.recipeId ?? null,
    is_demo: args.isDemo ?? false,
    created_at: args.createdAt ?? now.toISOString(),
  };
}

export const CATEGORY_FILTERS = ['All', ...CATEGORIES] as const;
