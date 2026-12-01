'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useRecipes } from '@/hooks/useRecipes';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { PageHeader } from '@/components/ui/card';
import { Chip, Input } from '@/components/ui/fields';
import { EmptyState } from '@/components/ui/misc';
import { RecipeCard } from '@/components/recipes/recipe-card';
import { Button } from '@/components/ui/button';

type F = 'all' | 'ready' | 'expiring' | 'quick';

export default function RecipesPage() {
  const { recommendations, excluded } = useRecipes();
  const { ingredients } = useFreshMind();
  const [filter, setFilter] = useState<F>('all');
  const [q, setQ] = useState('');
  const list = useMemo(() => recommendations.filter((r) => {
    if (q.trim() && !r.recipe.name.toLowerCase().includes(q.trim().toLowerCase())) return false;
    if (filter === 'ready') return r.readiness === 'ready';
    if (filter === 'expiring') return r.expiringUsed.length > 0;
    if (filter === 'quick') return r.recipe.cooking_time <= 20;
    return true;
  }), [recommendations, filter, q]);

  return (
    <div>
      <PageHeader title="Something delicious starts here." subtitle="Discover what you can cook with what you already have." />
      <div className="mb-6 space-y-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search recipes…" aria-label="Search recipes" className="pl-10" />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>Best matches</Chip>
          <Chip active={filter === 'ready'} onClick={() => setFilter('ready')}>Ready to Cook</Chip>
          <Chip active={filter === 'expiring'} onClick={() => setFilter('expiring')}>Uses expiring items</Chip>
          <Chip active={filter === 'quick'} onClick={() => setFilter('quick')}>Under 20 min</Chip>
        </div>
      </div>
      {ingredients.length === 0 && <div className="mb-6"><EmptyState emoji="🧺" title="Your fridge is empty" description="Add ingredients to get recipe matches. Browse all recipes below in the meantime." action={<Link href="/scan"><Button>Scan Your Fridge</Button></Link>} /></div>}
      {list.length === 0 ? (
        <EmptyState emoji="🍽️" title="No recipes found" description="Try another filter or search." action={<Button variant="secondary" onClick={() => { setFilter('all'); setQ(''); }}>Reset filters</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((r) => <RecipeCard key={r.recipe.id} rec={r} />)}</div>
      )}
      {excluded.length > 0 && (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted"><SlidersHorizontal className="h-4 w-4" />{excluded.length} recipe{excluded.length > 1 ? 's are' : ' is'} hidden by your diet or allergy settings. <Link href="/settings" className="font-medium text-brand hover:underline">Change preferences</Link></p>
      )}
    </div>
  );
}
