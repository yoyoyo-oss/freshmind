'use client';
import { Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Ingredient } from '@/types/ingredient';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { ExpiryBadge } from '@/components/ingredients/expiry-badge';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useToast } from '@/components/ui/toast';
import { round2, unitStep, UNIT_LABELS } from '@/lib/utils/units';
import { formatShort } from '@/lib/utils/date';

export function FridgeList({ items }: { items: Ingredient[] }) {
  const ui = useIngredientUI();
  const store = useFreshMind();
  const toast = useToast();
  const adjust = async (it: Ingredient, dir: 1 | -1) => {
    const step = unitStep(it.unit);
    const r = await store.adjustQuantity(it.id, dir * step);
    if (!r.ok) toast.error('Could not adjust', r.error);
    else if (dir < 0 && it.quantity - step <= 0.0001) toast.info(`${it.name} removed`, 'Quantity reached 0.');
  };
  return (
    <div className="overflow-hidden rounded-card border border-line bg-white shadow-soft">
      <ul className="divide-y divide-line">
        {items.map((it) => (
          <li key={it.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors hover:bg-canvas/60 sm:px-5">
            <button onClick={() => ui.openDetail(it.id)} className="focus-ring flex min-w-0 flex-1 basis-[200px] items-center gap-3 rounded-xl text-left">
              <FoodThumb name={it.name} category={it.category} size="sm" />
              <span className="min-w-0"><span className="block truncate font-medium">{it.name}</span><span className="block truncate text-xs text-muted">{it.category} · {it.storage_location}</span></span>
            </button>
            <div className="flex items-center gap-1.5" role="group" aria-label={`Quantity of ${it.name}`}>
              <button onClick={() => adjust(it, -1)} aria-label={`Decrease ${it.name}`} className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-line transition-colors hover:bg-brand-soft active:scale-90"><Minus className="h-4 w-4" /></button>
              <span className="tabular min-w-[70px] text-center text-sm font-medium">{round2(it.quantity)} <span className="text-muted">{UNIT_LABELS[it.unit].short}</span></span>
              <button onClick={() => adjust(it, 1)} aria-label={`Increase ${it.name}`} className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-line transition-colors hover:bg-brand-soft active:scale-90"><Plus className="h-4 w-4" /></button>
            </div>
            <div className="flex w-[150px] flex-col items-start gap-0.5"><ExpiryBadge expiry={it.expiry_date} /><span className="pl-1 text-[11px] text-muted">{formatShort(it.expiry_date)}{it.expiry_is_estimated ? ' · est.' : ''}</span></div>
            <div className="ml-auto flex gap-1">
              <button onClick={() => ui.openEdit(it.id)} aria-label={`Edit ${it.name}`} className="focus-ring rounded-xl p-2.5 text-muted transition-colors hover:bg-brand-soft hover:text-brand"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => ui.confirmDelete(it.id)} aria-label={`Delete ${it.name}`} className="focus-ring rounded-xl p-2.5 text-muted transition-colors hover:bg-danger-soft hover:text-danger"><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
