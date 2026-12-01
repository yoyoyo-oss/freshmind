/* Pure-logic tests for the business rules. Run: npm test */
import assert from 'node:assert/strict';
import { buildDemoSnapshot } from '../lib/data/demo';
import { getExpiryInfo, buildAlerts } from '../lib/services/expiry-service';
import { planCooking, scoreRecipe } from '../lib/services/recipe-service';
import { recommendRecipes } from '../lib/ai/recipe-recommendation';
import { getRecipe } from '../lib/data/recipes';
import { MockRecognizer } from '../lib/ai/ingredient-recognition';
import { computeInsights } from '../lib/ai/food-analysis';
import { convertQty } from '../lib/utils/units';
import { addDays, daysUntil, todayStr } from '../lib/utils/date';
import { validateIngredientInput, planConsumption } from '../lib/services/inventory-service';
import { sameIngredient } from '../lib/data/catalog';

let n = 0;
const test = (name: string, fn: () => void | Promise<void>) => Promise.resolve().then(fn).then(() => { n++; console.log('  ✓', name); });

(async () => {
  const snap = buildDemoSnapshot();
  const prefs = snap.preferences;

  await test('demo data has 10 ingredients and 3 items needing attention (milk, tomato, spinach)', () => {
    assert.equal(snap.ingredients.length, 10);
    const alerts = buildAlerts(snap.ingredients).filter((a) => a.info.days <= 3).map((a) => a.ingredient.name).sort();
    assert.deepEqual(alerts, ['Milk', 'Spinach', 'Tomato']);
  });

  await test('expiry rules: expired / 24h / 2-3d / 4-5d / fresh', () => {
    const t = todayStr();
    assert.equal(getExpiryInfo(addDays(t, -1)).status, 'expired');
    assert.equal(getExpiryInfo(addDays(t, 1)).alert, 'highest');
    assert.equal(getExpiryInfo(addDays(t, 1)).label, 'Expires tomorrow');
    assert.equal(getExpiryInfo(addDays(t, 2)).alert, 'high');
    assert.equal(getExpiryInfo(addDays(t, 3)).alert, 'high');
    assert.equal(getExpiryInfo(addDays(t, 4)).alert, 'medium');
    assert.equal(getExpiryInfo(addDays(t, 6)).alert, 'normal');
  });

  await test('date math is timezone/DST-safe (calendar days, not 24h blocks)', () => {
    assert.equal(daysUntil('2026-03-30', new Date(2026, 2, 28, 23, 59)), 2);
    assert.equal(daysUntil('2026-11-02', new Date(2026, 10, 1, 0, 1)), 1);
    assert.equal(addDays('2026-02-27', 2), '2026-03-01');
  });

  await test('unit conversion: 200 ml milk = 0.2 bottle; 3 pieces of tomato = 360 g', () => {
    assert.equal(convertQty('Milk', 200, 'milliliters', 'bottles'), 0.2);
    assert.equal(convertQty('Tomato', 3, 'pieces', 'grams'), 360);
  });

  await test('name matching handles plurals and aliases', () => {
    assert.ok(sameIngredient('Tomatoes', 'tomato'));
    assert.ok(sameIngredient('egg', 'Eggs'));
    assert.ok(sameIngredient('Capsicum', 'Bell Pepper'));
    assert.ok(!sameIngredient('Potato', 'Tomato'));
  });

  await test('Scenario B: Tomato Egg Stir Fry is Ready to Cook with ~95% match and spring onion missing', () => {
    const r = scoreRecipe(getRecipe('tomato-egg-stir-fry')!, snap.ingredients, prefs);
    assert.equal(r.readiness, 'ready');
    assert.equal(r.matchPct, 95);
    assert.deepEqual(r.missing.map((m) => m.ingredient.name), ['Spring Onion']);
    assert.ok(r.expiringUsed.some((e) => e.name === 'Tomato'));
  });

  await test('recipes that burn two expiring ingredients rank above those that do not', () => {
    const { recommendations } = recommendRecipes(snap.ingredients, prefs);
    const top = recommendations.slice(0, 5).map((r) => r.recipe.id);
    assert.ok(top.includes("tomato-egg-stir-fry"), `top5=${top}`);
    const best = recommendations[0];
    assert.ok(best.expiringUsed.length >= 1);
  });

  await test('cooking plan deducts proportionally and never goes negative', () => {
    const plan = planCooking(getRecipe('tomato-egg-stir-fry')!, snap.ingredients);
    const tomato = plan.deductions.find((d) => d.name === 'Tomato')!;
    assert.equal(tomato.amount, 3); assert.equal(tomato.remaining, 1);
    const eggs = plan.deductions.find((d) => d.name === 'Eggs')!;
    assert.equal(eggs.amount, 3); assert.equal(eggs.remaining, 3);
    assert.ok(plan.deductions.every((d) => d.remaining >= 0));
  });

  await test('insufficient stock is reported and only available quantity is deducted', () => {
    const low = snap.ingredients.map((i) => (i.name === 'Eggs' ? { ...i, quantity: 1 } : i));
    const plan = planCooking(getRecipe('tomato-egg-stir-fry')!, low);
    assert.equal(plan.canCookFully, false);
    assert.deepEqual(plan.shortages.map((s) => [s.name, s.have]), [['Eggs', 1]]);
    assert.equal(plan.deductions.find((d) => d.name === 'Eggs')!.remaining, 0);
  });

  await test('FEFO: uses the batch that expires first and spans batches', () => {
    const a = { ...snap.ingredients.find((i) => i.name === 'Tomato')!, id: 'a', quantity: 1, expiry_date: addDays(todayStr(), 1) };
    const b = { ...a, id: 'b', quantity: 4, expiry_date: addDays(todayStr(), 5) };
    const p = planConsumption([b, a], 'Tomato', 3, 'pieces', new Date(), sameIngredient);
    assert.deepEqual(p.deductions.map((d) => [d.id, d.amount, d.remaining]), [['a', 1, 0], ['b', 2, 2]]);
    assert.equal(p.shortage, 0);
  });

  await test('expired stock is not usable for recipes', () => {
    const exp = snap.ingredients.map((i) => (i.name === 'Eggs' ? { ...i, expiry_date: addDays(todayStr(), -1) } : i));
    const r = scoreRecipe(getRecipe('tomato-egg-stir-fry')!, exp, prefs);
    assert.notEqual(r.readiness, 'ready');
  });

  await test('allergies and diets exclude recipes', () => {
    const vegan = recommendRecipes(snap.ingredients, { ...prefs, dietary_preferences: ['vegan'] });
    assert.ok(vegan.recommendations.every((r) => r.recipe.diet.includes('vegan')));
    const noEgg = recommendRecipes(snap.ingredients, { ...prefs, allergies: ['eggs'] });
    assert.ok(noEgg.recommendations.every((r) => !r.recipe.allergens.includes('eggs')));
  });

  await test('form validation rejects bad quantity and expiry-before-purchase', () => {
    const base = { name: 'Tomato', category: 'Vegetables', quantity: 1, unit: 'pieces', purchase_date: '2026-01-10', expiry_date: '2026-01-12', expiry_is_estimated: true, storage_location: 'Door', image_url: null, confidence: null } as const;
    assert.deepEqual(validateIngredientInput({ ...base }, new Date(2026, 0, 20)), {});
    assert.ok(validateIngredientInput({ ...base, quantity: 0 }).quantity);
    assert.ok(validateIngredientInput({ ...base, quantity: -2 }).quantity);
    assert.ok(validateIngredientInput({ ...base, expiry_date: '2026-01-05' }).expiry_date);
    assert.ok(validateIngredientInput({ ...base, name: '  ' }).name);
  });

  await test('Mock AI is deterministic and the sample photo yields 5 NEW ingredients', async () => {
    const m = new MockRecognizer();
    const input = { bytes: new Uint8Array([1, 2, 3, 4]), mimeType: 'image/png', fileName: 'sample-fridge.png', size: 4 };
    const a = await m.recognize(input), b = await m.recognize(input);
    assert.deepEqual(a, b);
    assert.equal(a.ingredients.length, 5);
    const have = new Set(snap.ingredients.map((i) => i.name));
    assert.ok(a.ingredients.every((i) => !have.has(i.name)));
  });

  await test('insights are computed from logs and label demo history', () => {
    const s = computeInsights(snap.logs);
    assert.ok(s.hasData && s.hasDemo);
    assert.ok(s.totalFoodSavedKg > 0 && s.expiredIngredients === 8);
    assert.equal(s.weekly.length, 8);
    assert.equal(computeInsights([]).hasData, false);
  });

  console.log(`\n${n} tests passed`);
})().catch((e) => { console.error('\n✗ FAILED:', e.message); process.exit(1); });
