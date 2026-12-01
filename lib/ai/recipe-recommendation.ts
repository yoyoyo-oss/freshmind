/**
 * Recipe recommendation service layer.
 *
 * `RecommendationExplainer` is the seam for an LLM: the scoring itself is always the explainable,
 * deterministic algorithm in recipe-service.ts; an LLM (if configured) only phrases the "why".
 */
import type { Ingredient } from '@/types/ingredient';
import type { UserPreferences } from '@/types/inventory';
import type { Recipe, RecommendedRecipe } from '@/types/recipe';
import { exclusionReason, getAllRecipes, scoreRecipe } from '@/lib/services/recipe-service';
import { canonicalName } from '@/lib/data/catalog';

export interface RecommendationExplainer {
  readonly id: 'rules' | 'llm';
  explain(r: Omit<RecommendedRecipe, 'reason'>): Promise<string> | string;
}

function when(days: number): string {
  return days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
}

export function ruleBasedReason(r: Omit<RecommendedRecipe, 'reason'>): string {
  const exp = r.expiringUsed;
  if (exp.length >= 2) {
    return `Uses ${exp.length} ingredients that expire soon: ${exp.slice(0, 3).map((e) => `${e.name} (${when(e.days)})`).join(', ')}.`;
  }
  if (exp.length === 1) return `Uses your ${exp[0].name}, which expires ${when(exp[0].days)}.`;
  const short = r.missing.filter((m) => !m.ingredient.optional);
  if (short.length === 0) return `You have everything you need — ready in ${r.recipe.cooking_time} minutes.`;
  if (short.length === 1) return `Just one thing to pick up: ${canonicalName(short[0].ingredient.name)}.`;
  return `Matches ${r.matchPct}% of your ingredients; ${short.length} items to buy.`;
}

export const RuleExplainer: RecommendationExplainer = { id: 'rules', explain: ruleBasedReason };

export interface RecommendResult {
  recommendations: RecommendedRecipe[];
  excluded: { recipe: Recipe; reason: string }[];
}

/** Synchronous rule engine used by the UI (no network, always available). */
export function recommendRecipes(inventory: Ingredient[], prefs: UserPreferences, now: Date = new Date()): RecommendResult {
  const excluded: RecommendResult['excluded'] = [];
  const recommendations: RecommendedRecipe[] = [];
  for (const recipe of getAllRecipes()) {
    const why = exclusionReason(recipe, prefs);
    if (why) { excluded.push({ recipe, reason: why }); continue; }
    const scored = scoreRecipe(recipe, inventory, prefs, now);
    recommendations.push({ ...scored, reason: ruleBasedReason(scored) });
  }
  recommendations.sort((a, b) => b.score - a.score || b.matchPct - a.matchPct || a.recipe.cooking_time - b.recipe.cooking_time);
  return { recommendations, excluded };
}

/** Optional LLM phrasing of the reason, server-side (see app/api/recipe-reason). */
export async function llmReason(r: Omit<RecommendedRecipe, 'reason'>, apiKey: string): Promise<string> {
  const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const facts = {
    recipe: r.recipe.name, matchPct: r.matchPct, minutes: r.recipe.cooking_time,
    expiringSoon: r.expiringUsed, missing: r.missing.map((m) => canonicalName(m.ingredient.name)),
  };
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.OPENAI_TEXT_MODEL || 'gpt-4o-mini', temperature: 0.4, max_tokens: 80,
      messages: [
        { role: 'system', content: 'You are a friendly kitchen assistant. In one short sentence (max 25 words) explain why this recipe suits the user today. Use only the facts given; never invent nutrition numbers.' },
        { role: 'user', content: JSON.stringify(facts) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`LLM error ${res.status}`);
  const data = await res.json();
  return String(data.choices?.[0]?.message?.content ?? '').trim();
}
