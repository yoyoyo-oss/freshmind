import { NextResponse } from 'next/server';
import { llmReason, ruleBasedReason } from '@/lib/ai/recipe-recommendation';
import type { RecommendedRecipe } from '@/types/recipe';

export const runtime = 'nodejs';

/** Optional: rephrase the rule-based reason with an LLM when OPENAI_API_KEY is set. Falls back to rules. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { rec?: Omit<RecommendedRecipe, 'reason'> } | null;
  if (!body?.rec) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  const key = process.env.OPENAI_API_KEY;
  if (key && process.env.FRESHMIND_AI_MODE !== 'mock') {
    try {
      return NextResponse.json({ reason: await llmReason(body.rec, key), provider: 'llm' });
    } catch (e) {
      console.error('[recipe-reason]', e);
    }
  }
  return NextResponse.json({ reason: ruleBasedReason(body.rec), provider: 'rules' });
}
