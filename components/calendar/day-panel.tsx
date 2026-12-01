'use client';
import { useState } from 'react';
import { CalendarClock, Check, Info, Plus } from 'lucide-react';
import type { Ingredient } from '@/types/ingredient';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/fields';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { ExpiryBadge } from '@/components/ingredients/expiry-badge';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useToast } from '@/components/ui/toast';
import { formatLong, daysUntil } from '@/lib/utils/date';
import { formatQty } from '@/lib/utils/units';

export function DayPanel({ date, items }: { date: string; items: Ingredient[] }) {
  const ui = useIngredientUI();
  const store = useFreshMind();
  const toast = useToast();
  const [editing, setEditing] = useState<string | null>(null);
  const [newDate, setNewDate] = useState('');
  const rel = daysUntil(date);

  const saveDate = async (it: Ingredient) => {
    if (!newDate) return;
    const r = await store.updateIngredient(it.id, { expiry_date: newDate, expiry_is_estimated: false });
    if (r.ok) { toast.success(`${it.name} expiry updated`); setEditing(null); } else toast.error('Invalid date', r.error);
  };
  const useAll = async (it: Ingredient) => {
    const r = await store.markUsed(it.id, it.quantity);
    if (r.ok) toast.success(`${it.name} marked as used`); else toast.error('Could not update', r.error);
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold tracking-tight">{formatLong(date)}</h3>
          <p className="text-sm text-muted">{rel === 0 ? 'Today' : rel === 1 ? 'Tomorrow' : rel === -1 ? 'Yesterday' : rel > 0 ? `In ${rel} days` : `${-rel} days ago`} · {items.length} expiring</p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => ui.openAdd({ expiry_date: date, expiry_is_estimated: false })}><Plus className="h-4 w-4" />Add</Button>
      </div>
      {items.length === 0 ? (
        <p className="rounded-2xl bg-canvas px-4 py-8 text-center text-sm text-muted">Nothing expires on this day. 🌿</p>
      ) : (
        <ul className="space-y-3">
          {items.map((it) => (
            <li key={it.id} className="rounded-2xl border border-line p-3">
              <div className="flex items-center gap-3">
                <button onClick={() => ui.openDetail(it.id)} className="focus-ring flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left" aria-label={`Details for ${it.name}`}>
                  <FoodThumb name={it.name} category={it.category} size="md" />
                  <span className="min-w-0"><span className="block truncate font-medium">{it.name}</span><span className="block text-sm text-muted">{formatQty(it.quantity, it.unit)}</span><ExpiryBadge expiry={it.expiry_date} className="mt-1" /></span>
                </button>
              </div>
              {it.expiry_is_estimated && <p className="mt-2 flex items-center gap-1.5 text-xs text-[#8a5a14]"><Info className="h-3.5 w-3.5" />Estimated date — check the package.</p>}
              {editing === it.id ? (
                <div className="mt-3 flex items-center gap-2">
                  <Input type="date" value={newDate} min={it.purchase_date} onChange={(e) => setNewDate(e.target.value)} aria-label="New expiry date" className="h-10" />
                  <Button size="sm" onClick={() => saveDate(it)}>Save</Button><Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="secondary" className="flex-1" onClick={() => { setEditing(it.id); setNewDate(it.expiry_date); }}><CalendarClock className="h-4 w-4" />Change date</Button>
                  {daysUntil(it.expiry_date) >= 0
                    ? <Button size="sm" className="flex-1" onClick={() => useAll(it)}><Check className="h-4 w-4" />Mark used</Button>
                    : <Button size="sm" variant="dangerSoft" className="flex-1" onClick={async () => { const r = await store.discardExpired(it.id); if (r.ok) toast.info(`${it.name} discarded`, 'Logged as expired.'); }}>Discard</Button>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
