'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Check, ChefHat, Clock, Flame, Info, Play, ShoppingBasket, Users } from 'lucide-react';
import { useRecipes } from '@/hooks/useRecipes';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { getRecipe } from '@/lib/data/recipes';
import { exclusionReason, planCooking } from '@/lib/services/recipe-service';
import { RecipeHero, ReadinessBadge } from '@/components/recipes/recipe-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/misc';
import { canonicalName, emojiFor } from '@/lib/data/catalog';
import { formatQty, round2 } from '@/lib/utils/units';
import { scoreRecipe } from '@/lib/services/recipe-service';
import { ruleBasedReason } from '@/lib/ai/recipe-recommendation';
import { cn } from '@/lib/utils/cn';

export default function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { ingredients, preferences } = useFreshMind();
  const { recommendations } = useRecipes();
  const [warn, setWarn] = useState(false);
  const recipe = getRecipe(id);

  const rec = useMemo(() => {
    if (!recipe) return null;
    const found = recommendations.find((r) => r.recipe.id === recipe.id);
    if (found) return found;
    const s = scoreRecipe(recipe, ingredients, preferences);
    return { ...s, reason: ruleBasedReason(s) };
  }, [recipe, recommendations, ingredients, preferences]);

  if (!recipe || !rec) return <EmptyState emoji="🔍" title="Recipe not found" action={<Link href="/recipes"><Button>Browse recipes</Button></Link>} />;

  const conflict = exclusionReason(recipe, preferences);
  const plan = planCooking(recipe, ingredients);
  const start = () => (plan.canCookFully ? router.push(`/recipes/${recipe.id}/cook`) : setWarn(true));

  return (
    <div className="pb-8">
      <Link href="/recipes" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />All recipes</Link>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <RecipeHero emoji={recipe.emoji} category={recipe.category} className="h-64 rounded-[32px] shadow-soft sm:h-80" size="text-9xl" />
          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2"><ReadinessBadge rec={rec} /><Badge tone="green">{rec.matchPct}% match</Badge><Badge tone="outline">{recipe.category}</Badge></div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{recipe.name}</h1>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">{recipe.description}</p>
            <div className="mt-5 flex flex-wrap gap-5 text-sm">
              <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand" /><b>{recipe.cooking_time}</b> min</span>
              <span className="flex items-center gap-2"><ChefHat className="h-4 w-4 text-brand" />{recipe.difficulty}</span>
              <span className="flex items-center gap-2"><Users className="h-4 w-4 text-brand" />Serves {recipe.servings}</span>
            </div>
            {rec.expiringUsed.length > 0 && <p className="mt-4 flex items-start gap-2 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-[#8a5a14]"><Flame className="mt-0.5 h-4 w-4 shrink-0" />{rec.reason}</p>}
            {conflict && <p className="mt-3 flex items-start gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />This recipe conflicts with your preferences: {conflict.toLowerCase()}.</p>}
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold">Good to know</p>
              <div className="flex flex-wrap gap-2">{recipe.highlights.map((h) => <Badge key={h} tone="neutral">{h}</Badge>)}</div>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-muted"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />Exact nutrition values depend on brands and portions, so we don&apos;t show numbers we can&apos;t verify.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <h2 className="mb-1 text-lg font-semibold">Ingredients</h2>
            <p className="mb-4 text-sm text-muted">Compared with what&apos;s in your fridge right now.</p>
            <ul className="divide-y divide-line">
              {rec.lines.map((l) => (
                <li key={l.ingredient.name} className="flex items-center gap-3 py-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas text-xl">{emojiFor(l.ingredient.name)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{canonicalName(l.ingredient.name)} {l.ingredient.optional && <span className="text-xs font-normal text-muted">(optional)</span>}</p>
                    <p className="tabular text-sm text-muted">Need {formatQty(l.need, l.ingredient.unit)}{l.status !== 'missing' && <> · have {round2(l.have)}</>}</p>
                  </div>
                  {l.status === 'available' && <Badge tone="green"><Check className="h-3 w-3" />Available in your fridge</Badge>}
                  {l.status === 'short' && <Badge tone="warn">Not enough</Badge>}
                  {l.status === 'missing' && <Badge tone={l.ingredient.optional ? 'neutral' : 'danger'}><ShoppingBasket className="h-3 w-3" />Missing ingredient</Badge>}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">Pantry staples assumed: {recipe.pantry.join(', ')}.</p>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold">Steps</h2>
            <ol className="space-y-4">
              {recipe.instructions.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">{i + 1}</span>
                  <div><p className="font-medium">{s.title}</p><p className="text-sm leading-relaxed text-muted">{s.text}</p></div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <div className="sticky bottom-20 z-20 mt-8 md:bottom-4">
        <div className="mx-auto flex max-w-xl items-center gap-3 rounded-3xl border border-line bg-white/95 p-3 shadow-lift backdrop-blur-xl">
          <div className="min-w-0 flex-1 pl-2 text-sm"><p className="truncate font-semibold">{recipe.name}</p><p className="text-xs text-muted">{plan.canCookFully ? 'Everything is in your fridge' : `${plan.shortages.length} ingredient${plan.shortages.length > 1 ? 's' : ''} short`}</p></div>
          <Button size="lg" onClick={start}><Play className="h-4 w-4" />Start Cooking</Button>
        </div>
      </div>

      <ConfirmDialog open={warn} onOpenChange={setWarn} title="You're short on a few ingredients"
        description={<><p>Not enough in your fridge for:</p><ul className="my-2 list-disc pl-5">{plan.shortages.map((s) => <li key={s.name}>{s.name} — need {round2(s.need)} {s.unit}, have {round2(s.have)}</li>)}</ul><p>You can still cook. Only what you actually have will be deducted — stock never goes negative.</p></>}
        confirmLabel="Cook anyway" onConfirm={() => router.push(`/recipes/${recipe.id}/cook`)} />
    </div>
  );
}
