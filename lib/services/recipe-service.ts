import type { Ingredient } from '@/types/ingredient';
import type { UserPreferences } from '@/types/inventory';
import type { Recipe, RecommendedRecipe, ScoreBreakdown, StockLine } from '@/types/recipe';
import { RECIPES } from '@/lib/data/recipes';
import { canonicalName, categoryFor, findCatalog, sameIngredient } from '@/lib/data/catalog';
import { convertQty, round2, round4 } from '@/lib/utils/units';
import { daysUntil } from '@/lib/utils/date';
import { planConsumption, type Deduction } from './inventory-service';

export const getAllRecipes = (): Recipe[] => RECIPES;

/** Weights of the explainable scoring formula (spec §9.2). */
export const SCORE_WEIGHTS = { ingredientMatch: 0.4, expiryPriority: 0.3, quantityUtilization: 0.15, cookingPreference: 0.15 } as const;
const OPTIONAL_WEIGHT = 0.1;

/** How much of one recipe line the current (non-expired) inventory covers. */
export function buildStockLines(recipe: Recipe, inventory: Ingredient[], now: Date = new Date()): StockLine[] {
  return recipe.ingredients.map((ingredient) => {
    const batches = inventory.filter((i) => sameIngredient(i.name, ingredient.name) && daysUntil(i.expiry_date, now) >= 0 && i.quantity > 0);
    const have = batches.reduce((sum, b) => sum + convertQty(b.name, b.quantity, b.unit, ingredient.unit), 0);
    const need = ingredient.quantity;
    const status = have <= 1e-6 ? 'missing' : have + 1e-6 < need ? 'short' : 'available';
    const expiryDays = batches.length ? Math.min(...batches.map((b) => daysUntil(b.expiry_date, now))) : null;
    return { ingredient, category: categoryFor(ingredient.name), have: round2(have), need, status, expiryDays };
  });
}

function urgency(days: number): number {
  if (days <= 1) return 100;
  if (days <= 3) return 80;
  if (days <= 5) return 50;
  if (days <= 7) return 25;
  return 0;
}

function timeFit(minutes: number, pref: UserPreferences['cooking_time_preference']): number {
  if (pref === 'quick') return minutes <= 20 ? 100 : minutes <= 30 ? 60 : 25;
  if (pref === 'medium') return minutes <= 40 ? 100 : minutes <= 55 ? 60 : 30;
  return 100;
}

/** Returns a reason string if the recipe violates dietary preferences/allergies. */
export function exclusionReason(recipe: Recipe, prefs: UserPreferences): string | null {
  const allergy = prefs.allergies.find((a) => recipe.allergens.includes(a as never));
  if (allergy) return `Contains ${allergy}`;
  const diet = prefs.dietary_preferences.find((d) => !recipe.diet.includes(d as never));
  if (diet) return `Not ${diet}`;
  return null;
}

export function scoreRecipe(recipe: Recipe, inventory: Ingredient[], prefs: UserPreferences, now: Date = new Date()): Omit<RecommendedRecipe, 'reason'> {
  const lines = buildStockLines(recipe, inventory, now);

  // 1) Ingredient match — coverage weighted (optional items count 0.1)
  let wSum = 0;
  let cSum = 0;
  for (const l of lines) {
    const w = l.ingredient.optional ? OPTIONAL_WEIGHT : 1;
    wSum += w;
    cSum += w * Math.min(1, l.have / l.need);
  }
  const ingredientMatch = wSum ? (cSum / wSum) * 100 : 0;

  // 2) Expiry priority — rewards using several soon-to-expire items
  // Each line's urgency is scaled by how much of the stock the recipe really rescues (a splash of milk
  // from an expiring bottle is worth less than using the whole bottle) and halved for optional items.
  const urg = lines
    .filter((l) => l.have > 0 && l.expiryDays !== null)
    .map((l) => urgency(l.expiryDays as number) * (0.4 + 0.6 * Math.min(1, l.need / l.have)) * (l.ingredient.optional ? 0.5 : 1))
    .sort((a, b) => b - a);
  const expiryPriority = Math.min(100, (urg[0] ?? 0) + 0.6 * (urg[1] ?? 0) + 0.3 * (urg[2] ?? 0));

  // 3) Quantity utilisation — how much of the stock the recipe actually puts to use
  const used = lines.filter((l) => l.have > 0).map((l) => Math.min(1, l.need / l.have));
  const quantityUtilization = used.length ? (used.reduce((a, b) => a + b, 0) / used.length) * 100 : 0;

  // 4) Cooking preference — time fit + favourite ingredient categories
  const tf = timeFit(recipe.cooking_time, prefs.cooking_time_preference);
  const mains = recipe.ingredients.filter((i) => !i.optional);
  const fav = prefs.favorite_categories.length
    ? (mains.filter((i) => prefs.favorite_categories.includes(categoryFor(i.name))).length / Math.max(1, mains.length)) * 100
    : 70;
  const cookingPreference = 0.5 * tf + 0.5 * fav;

  const breakdown: ScoreBreakdown = {
    ingredientMatch: Math.round(ingredientMatch),
    expiryPriority: Math.round(expiryPriority),
    quantityUtilization: Math.round(quantityUtilization),
    cookingPreference: Math.round(cookingPreference),
  };
  const score = Math.round(
    ingredientMatch * SCORE_WEIGHTS.ingredientMatch +
      expiryPriority * SCORE_WEIGHTS.expiryPriority +
      quantityUtilization * SCORE_WEIGHTS.quantityUtilization +
      cookingPreference * SCORE_WEIGHTS.cookingPreference,
  );

  const requiredLines = lines.filter((l) => !l.ingredient.optional);
  const requiredProblems = requiredLines.filter((l) => l.status !== 'available');
  const readiness = requiredProblems.length === 0 ? 'ready' : requiredProblems.length <= 2 ? 'almost' : 'shopping';
  const expiringUsed = lines
    .filter((l) => l.have > 0 && l.expiryDays !== null && (l.expiryDays as number) <= 3)
    .map((l) => ({ name: canonicalName(l.ingredient.name), days: l.expiryDays as number }))
    .sort((a, b) => a.days - b.days);

  return {
    recipe,
    score,
    breakdown,
    matchPct: Math.round(ingredientMatch),
    readiness,
    lines,
    available: lines.filter((l) => l.status === 'available'),
    missing: lines.filter((l) => l.status !== 'available'),
    expiringUsed,
  };
}

export interface CookPlan {
  deductions: (Deduction & { recipeIngredient: string })[];
  shortages: { name: string; need: number; unit: string; have: number }[];
  canCookFully: boolean;
}

/** What "Mark as Cooked" will deduct. Optional items are deducted only if available. Never negative. */
export function planCooking(recipe: Recipe, inventory: Ingredient[], now: Date = new Date()): CookPlan {
  const deductions: CookPlan['deductions'] = [];
  const shortages: CookPlan['shortages'] = [];
  // simulate sequentially on a working copy so two lines of the same ingredient can't double-spend
  let working = inventory.map((i) => ({ ...i }));
  for (const line of recipe.ingredients) {
    const plan = planConsumption(working, line.name, line.quantity, line.unit, now, sameIngredient);
    for (const d of plan.deductions) {
      deductions.push({ ...d, recipeIngredient: line.name });
      working = working.map((w) => (w.id === d.id ? { ...w, quantity: round4(w.quantity - d.amount) } : w));
    }
    if (plan.shortage > 0 && !line.optional) {
      shortages.push({ name: canonicalName(line.name), need: line.quantity, unit: line.unit, have: round4(line.quantity - plan.shortage) });
    }
  }
  return { deductions, shortages, canCookFully: shortages.length === 0 };
}

/** Other ingredients that most often appear alongside this one in recipes (data-driven pairings). */
export function suggestedPairings(name: string, inventory: Ingredient[], limit = 4): { name: string; inFridge: boolean }[] {
  const counts = new Map<string, number>();
  for (const r of RECIPES) {
    if (!r.ingredients.some((i) => sameIngredient(i.name, name))) continue;
    for (const i of r.ingredients) {
      if (sameIngredient(i.name, name)) continue;
      const key = canonicalName(i.name);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([n, c]) => ({ name: n, c, inFridge: inventory.some((i) => sameIngredient(i.name, n) && daysUntil(i.expiry_date) >= 0) }))
    .sort((a, b) => Number(b.inFridge) - Number(a.inFridge) || b.c - a.c)
    .slice(0, limit)
    .map(({ name: n, inFridge }) => ({ name: n, inFridge }));
}

export function recipesUsing(name: string): Recipe[] {
  return RECIPES.filter((r) => r.ingredients.some((i) => sameIngredient(i.name, name)));
}

export { findCatalog };
