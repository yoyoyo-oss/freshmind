'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Apple, ChefHat, Leaf, Plus, ScanLine, TimerReset } from 'lucide-react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useRecipes } from '@/hooks/useRecipes';
import { useExpiry } from '@/hooks/useExpiry';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { Button } from '@/components/ui/button';
import { SectionTitle } from '@/components/ui/card';
import { StatCard } from '@/components/dashboard/stat-card';
import { UseTheseFirst } from '@/components/dashboard/use-these-first';
import { SmartReminders } from '@/components/dashboard/smart-reminders';
import { RecipeCard } from '@/components/recipes/recipe-card';
import { computeInsights } from '@/lib/ai/food-analysis';
import { greeting } from '@/lib/utils/date';

export default function DashboardPage() {
  const { ingredients, logs, profile } = useFreshMind();
  const { recommendations } = useRecipes();
  const { attention } = useExpiry();
  const ui = useIngredientUI();
  const [hello, setHello] = useState('Hello');
  useEffect(() => setHello(greeting()), []);

  const insights = useMemo(() => computeInsights(logs), [logs]);
  const available = recommendations.filter((r) => r.matchPct >= 70).length;
  const top3 = recommendations.slice(0, 3);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl" suppressHydrationWarning>{hello}, {profile.name} 👋</h1>
          <p className="mt-1.5 text-lg text-muted">What would you like to cook today?</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/scan"><Button size="lg"><ScanLine className="h-5 w-5" />Scan Your Fridge</Button></Link>
          <Button size="lg" variant="secondary" onClick={() => ui.openAdd()}><Plus className="h-5 w-5" />Add Ingredient</Button>
        </div>
      </div>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={<Apple className="h-5 w-5" />} label="Total Ingredients" value={ingredients.length} caption="Currently in your fridge" />
        <StatCard icon={<TimerReset className="h-5 w-5" />} tone={attention.length ? 'warn' : 'default'} label="Expiring Soon" value={attention.length} caption="Need your attention" />
        <StatCard icon={<ChefHat className="h-5 w-5" />} label="Recipes Available" value={available} caption="Based on your ingredients" />
        <StatCard icon={<Leaf className="h-5 w-5" />} label="Food Waste Saved" value={insights.last30SavedKg} decimals={1} suffix="kg" caption="Food saved this month" />
      </section>

      <UseTheseFirst />

      <section>
        <SectionTitle title="Recommended for You" subtitle="Picked from what you have — expiring items first" action={<Link href="/recipes" className="text-sm font-medium text-brand hover:underline">See all recipes</Link>} />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{top3.map((r) => <RecipeCard key={r.recipe.id} rec={r} compact />)}</div>
        {top3.length === 0 && <p className="text-sm text-muted">No recipes match your preferences yet. Adjust them in Settings.</p>}
      </section>

      <SmartReminders />
    </div>
  );
}
