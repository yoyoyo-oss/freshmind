'use client';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Card, SectionTitle } from '@/components/ui/card';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { ExpiryBadge } from '@/components/ingredients/expiry-badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/misc';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useExpiry } from '@/hooks/useExpiry';
import { useRecipes } from '@/hooks/useRecipes';
import { STATUS_STYLES } from '@/lib/services/expiry-service';
import { formatQty } from '@/lib/utils/units';
import { recipesUsing } from '@/lib/services/recipe-service';
import { cn } from '@/lib/utils/cn';

export function UseTheseFirst() {
  const { attention } = useExpiry();
  const ui = useIngredientUI();
  const { ingredients } = useFreshMind();
  const { recommendations } = useRecipes();
  const list = attention.slice(0, 6);

  return (
    <section aria-labelledby="use-first">
      <SectionTitle title="Use These First" subtitle="Ingredients that need your attention" action={attention.length > 0 ? <Link href="/calendar" className="flex items-center gap-1 text-sm font-medium text-brand hover:underline">Expiry calendar <ArrowRight className="h-4 w-4" /></Link> : undefined} />
      {list.length === 0 ? (
        <EmptyState emoji={ingredients.length ? '🌿' : '🧺'} title={ingredients.length ? 'Nothing is about to expire' : 'Your fridge is empty'}
          description={ingredients.length ? 'Everything in your fridge has plenty of time left.' : 'Scan a photo or add ingredients to start tracking freshness.'}
          action={!ingredients.length ? <><Link href="/scan"><Button>Scan Your Fridge</Button></Link><Button variant="secondary" onClick={() => ui.openAdd()}>Add Ingredient</Button></> : undefined} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(({ ingredient: it, info }) => {
            const s = STATUS_STYLES[info.status];
            const rec = recommendations.find((r) => recipesUsing(it.name).some((x) => x.id === r.recipe.id) && r.recipe.id);
            const top = recommendations.filter((r) => recipesUsing(it.name).some((x) => x.id === r.recipe.id))[0] ?? rec;
            return (
              <Card key={it.id} className="group relative overflow-hidden p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
                <span className={cn('absolute inset-y-0 left-0 w-1', s.dot)} />
                <button onClick={() => ui.openDetail(it.id)} className="focus-ring flex w-full items-center gap-4 rounded-2xl text-left" aria-label={`View ${it.name}`}>
                  <FoodThumb name={it.name} category={it.category} size="lg" className="transition-transform duration-300 group-hover:scale-105" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-semibold">{it.name}</span>
                    <span className="block text-sm text-muted">{formatQty(it.quantity, it.unit)} left</span>
                    <span className="mt-1.5 block"><ExpiryBadge expiry={it.expiry_date} /></span>
                  </span>
                </button>
                {top && (
                  <Link href={`/recipes/${top.recipe.id}`} className="focus-ring mt-3 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-brand-soft">
                    <Sparkles className="h-3.5 w-3.5 text-brand" /><span className="truncate">Try: {top.recipe.name}</span><ArrowRight className="ml-auto h-3.5 w-3.5 text-muted" />
                  </Link>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
