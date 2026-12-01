'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Grid3X3, List, Plus, Refrigerator, ScanLine, Search, X } from 'lucide-react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { filterAndSort, type CategoryFilter, type SortKey } from '@/hooks/useInventory';
import { PageHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Chip, Input, Segmented, Select } from '@/components/ui/fields';
import { EmptyState } from '@/components/ui/misc';
import { FridgeVisual } from '@/components/fridge/fridge-visual';
import { FridgeGrid } from '@/components/fridge/fridge-grid';
import { FridgeList } from '@/components/fridge/fridge-list';
import { CATEGORIES } from '@/types/ingredient';

type View = 'visual' | 'grid' | 'list';

export default function FridgePage() {
  const { ingredients } = useFreshMind();
  const ui = useIngredientUI();
  const [view, setView] = useState<View>('visual');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [sort, setSort] = useState<SortKey>('expiring');
  const items = useMemo(() => filterAndSort(ingredients, { query, category, sort }), [ingredients, query, category, sort]);
  const filtered = query.trim() !== '' || category !== 'All';

  return (
    <div>
      <PageHeader title="My Fridge" subtitle={`${ingredients.length} ingredients · tap anything to see details`}
        actions={<><Link href="/scan"><Button variant="secondary"><ScanLine className="h-4 w-4" />Scan</Button></Link><Button onClick={() => ui.openAdd()}><Plus className="h-4 w-4" />Add Ingredient</Button></>} />

      <div className="mb-5 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Segmented<View> value={view} onChange={setView} options={[{ value: 'visual', label: 'Visual View', icon: <Refrigerator className="h-4 w-4" /> }, { value: 'grid', label: 'Grid View', icon: <Grid3X3 className="h-4 w-4" /> }, { value: 'list', label: 'List View', icon: <List className="h-4 w-4" /> }]} className="self-start [&_span]:hidden sm:[&_span]:inline" />
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search ingredients…" aria-label="Search ingredients" className="pl-10 pr-10" />
            {query && <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-canvas"><X className="h-4 w-4" /></button>}
          </div>
          <div className="w-full md:w-52"><Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}><option value="expiring">Sort: Expiring Soon</option><option value="recent">Sort: Recently Added</option><option value="name">Sort: Name</option><option value="priority">Sort: Priority</option></Select></div>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {(['All', ...CATEGORIES] as CategoryFilter[]).map((c) => <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Chip>)}
        </div>
      </div>

      {ingredients.length === 0 ? (
        <EmptyState emoji="🧺" title="Your fridge is empty" description="Scan a photo of your fridge and we'll identify the ingredients, or add them by hand."
          action={<><Link href="/scan"><Button>Scan Your Fridge</Button></Link><Button variant="secondary" onClick={() => ui.openAdd()}>Add Ingredient</Button></>} />
      ) : items.length === 0 && view !== 'visual' ? (
        <EmptyState emoji="🔎" title="No matching ingredients" description="Try a different search or clear the filters." action={filtered ? <Button variant="secondary" onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</Button> : undefined} />
      ) : (
        <>
          {view === 'visual' && <FridgeVisual items={items} />}
          {view === 'grid' && <FridgeGrid items={items} />}
          {view === 'list' && <FridgeList items={items} />}
          {view === 'visual' && items.length === 0 && filtered && <p className="mt-4 text-center text-sm text-muted">No items match. <button className="font-medium text-brand underline" onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button></p>}
        </>
      )}
    </div>
  );
}
