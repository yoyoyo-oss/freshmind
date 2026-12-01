'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Check, Clock, MapPin, Minus, Pencil, Plus, Trash2, X, Sparkles, ChefHat, Trash } from 'lucide-react';
import { useIngredientUI } from './ingredient-ui';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FoodThumb } from './food-thumb';
import { ExpiryBadge, PriorityBadge } from './expiry-badge';
import { getExpiryInfo, STATUS_STYLES } from '@/lib/services/expiry-service';
import { recipesUsing, suggestedPairings } from '@/lib/services/recipe-service';
import { useRecipes } from '@/hooks/useRecipes';
import { formatQty, round2, unitStep, UNIT_LABELS } from '@/lib/utils/units';
import { formatShort } from '@/lib/utils/date';
import { emojiFor, sameIngredient } from '@/lib/data/catalog';
import { cn } from '@/lib/utils/cn';

export function IngredientDetailPanel() {
  const ui = useIngredientUI();
  const { ingredients } = useFreshMind();
  const item = ui.selectedId ? ingredients.find((i) => i.id === ui.selectedId) : undefined;

  useEffect(() => {
    if (ui.selectedId && !item) ui.closeDetail(); // item was used up / deleted
  }, [ui, item]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && ui.closeDetail();
    if (ui.selectedId) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ui]);

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div key="bd" className="fixed inset-0 z-40 bg-ink/25 backdrop-blur-[1px] lg:pointer-events-none lg:bg-transparent lg:backdrop-blur-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={ui.closeDetail} />
          <motion.aside key="panel" role="dialog" aria-label={`${item.name} details`}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-[28px] border border-line bg-white shadow-lift lg:inset-y-3 lg:left-auto lg:right-3 lg:max-h-none lg:w-[400px] lg:rounded-[28px]"
            initial={{ opacity: 0, y: 40, x: 0 }} animate={{ opacity: 1, y: 0, x: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}>
            <PanelBody id={item.id} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function PanelBody({ id }: { id: string }) {
  const ui = useIngredientUI();
  const store = useFreshMind();
  const toast = useToast();
  const { recommendations } = useRecipes();
  const item = store.ingredients.find((i) => i.id === id)!;
  const step = unitStep(item.unit);
  const [amount, setAmount] = useState<string>('1');
  const [busy, setBusy] = useState(false);

  useEffect(() => { setAmount(String(Math.min(item.quantity, step))); }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const info = getExpiryInfo(item.expiry_date);
  const st = STATUS_STYLES[info.status];
  const pairings = useMemo(() => suggestedPairings(item.name, store.ingredients), [item.name, store.ingredients]);
  const recipes = useMemo(() => {
    const ids = new Set(recipesUsing(item.name).map((r) => r.id));
    return recommendations.filter((r) => ids.has(r.recipe.id)).slice(0, 3);
  }, [recommendations, item.name]);

  const amt = Number(amount);
  const amtValid = Number.isFinite(amt) && amt > 0 && amt <= item.quantity + 1e-9;
  const isExpired = info.days < 0;

  const use = async () => {
    if (!amtValid) { toast.error('Check the amount', `Enter a number between 0 and ${round2(item.quantity)}.`); return; }
    setBusy(true);
    const r = await store.markUsed(item.id, amt);
    setBusy(false);
    if (r.ok) toast.success(`Marked ${formatQty(amt, item.unit)} of ${item.name} as used`, amt >= item.quantity - 1e-9 ? 'Removed from your fridge.' : undefined);
    else toast.error('Could not update', r.error);
  };
  const adjust = async (dir: 1 | -1) => {
    const r = await store.adjustQuantity(item.id, dir * step);
    if (!r.ok) toast.error('Could not adjust', r.error);
    else if (dir < 0 && item.quantity - step <= 0.0001) toast.info(`${item.name} removed`, 'Quantity reached 0.');
  };

  return (
    <div className="p-6">
      <div className="mb-5 flex items-start justify-between">
        <Badge tone="outline"><MapPin className="h-3 w-3" />{item.storage_location}</Badge>
        <button onClick={ui.closeDetail} aria-label="Close details" className="focus-ring -mr-2 -mt-2 rounded-xl p-2 text-muted hover:bg-canvas"><X className="h-5 w-5" /></button>
      </div>

      <div className="flex items-center gap-4">
        <FoodThumb name={item.name} category={item.category} size="xl" />
        <div className="min-w-0">
          <h3 className="truncate text-2xl font-semibold tracking-tight">{item.name}</h3>
          <p className="mt-0.5 text-sm text-muted">{item.category}</p>
          <div className="mt-2 flex flex-wrap gap-1.5"><ExpiryBadge expiry={item.expiry_date} /><PriorityBadge expiry={item.expiry_date} /></div>
        </div>
      </div>

      <div className={cn('mt-5 grid grid-cols-2 gap-3 rounded-2xl p-4', st.bg)}>
        <div>
          <p className="text-xs text-muted">Days left</p>
          <p className={cn('tabular text-3xl font-semibold', st.text)}>{info.days < 0 ? 'Expired' : info.days}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Quantity</p>
          <div className="mt-1 flex items-center gap-2">
            <button onClick={() => adjust(-1)} aria-label="Decrease quantity" className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-soft transition-transform active:scale-90"><Minus className="h-4 w-4" /></button>
            <span className="tabular min-w-[3ch] text-center text-lg font-semibold">{round2(item.quantity)}</span>
            <button onClick={() => adjust(1)} aria-label="Increase quantity" className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-soft transition-transform active:scale-90"><Plus className="h-4 w-4" /></button>
          </div>
          <p className="mt-1 text-xs text-muted">{UNIT_LABELS[item.unit].plural}</p>
        </div>
      </div>

      <dl className="mt-5 space-y-3 text-sm">
        <Row icon={<CalendarDays className="h-4 w-4" />} label="Purchased" value={formatShort(item.purchase_date)} />
        <Row icon={<Clock className="h-4 w-4" />} label="Expires" value={<span className="flex items-center gap-2">{formatShort(item.expiry_date)}{item.expiry_is_estimated && <Badge tone="warn" className="px-2 py-0.5 text-[10px]">Estimated</Badge>}</span>} />
        {item.confidence !== null && <Row icon={<Sparkles className="h-4 w-4" />} label="AI confidence" value={`${Math.round(item.confidence * 100)}%`} />}
      </dl>

      {pairings.length > 0 && (
        <section className="mt-6">
          <h4 className="mb-2 text-sm font-semibold">Suggested pairings</h4>
          <div className="flex flex-wrap gap-2">
            {pairings.map((p) => (
              <span key={p.name} className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm', p.inFridge ? 'border-brand-sage bg-brand-soft text-brand' : 'border-line text-muted')}>
                <span>{emojiFor(p.name)}</span>{p.name}{p.inFridge && <Check className="h-3.5 w-3.5" />}
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted">Ingredients that often go together in recipes. ✓ = in your fridge.</p>
        </section>
      )}

      <section className="mt-6">
        <h4 className="mb-2 text-sm font-semibold">Recommended recipes</h4>
        {recipes.length === 0 ? <p className="text-sm text-muted">No recipes use this ingredient yet.</p> : (
          <ul className="space-y-2">
            {recipes.map((r) => (
              <li key={r.recipe.id}>
                <Link href={`/recipes/${r.recipe.id}`} onClick={ui.closeDetail} className="focus-ring flex items-center gap-3 rounded-2xl border border-line p-3 transition-all hover:border-brand-sage hover:bg-brand-soft/60">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas text-xl">{r.recipe.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{r.recipe.name}</span>
                    <span className="text-xs text-muted">{r.recipe.cooking_time} min · {r.matchPct}% match</span>
                  </span>
                  <ChefHat className="h-4 w-4 text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-line p-4">
        <h4 className="mb-3 text-sm font-semibold">{isExpired ? 'This ingredient has expired' : 'Mark as used'}</h4>
        {isExpired ? (
          <Button variant="dangerSoft" className="w-full" onClick={async () => { const r = await store.discardExpired(item.id); if (r.ok) toast.info(`${item.name} discarded`, 'Logged as expired in your insights.'); else toast.error('Could not update', r.error); }}>
            <Trash className="h-4 w-4" /> Discard & log as expired
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <input aria-label="Amount to use" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)}
              className={cn('focus-ring h-11 w-20 rounded-btn border bg-white px-3 text-center text-sm tabular', amtValid ? 'border-line' : 'border-danger')} />
            <button onClick={() => setAmount(String(round2(item.quantity)))} className="focus-ring h-11 rounded-btn border border-line px-3 text-sm text-muted hover:bg-canvas">All</button>
            <Button className="flex-1" onClick={use} loading={busy} disabled={!amtValid}><Check className="h-4 w-4" /> Mark as Used</Button>
          </div>
        )}
        {!isExpired && !amtValid && <p className="mt-2 text-xs text-danger">Enter an amount up to {round2(item.quantity)} {UNIT_LABELS[item.unit].plural}.</p>}
      </section>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => ui.openEdit(item.id)}><Pencil className="h-4 w-4" /> Edit Ingredient</Button>
        <Button variant="dangerSoft" onClick={() => ui.confirmDelete(item.id)}><Trash2 className="h-4 w-4" /> Delete Ingredient</Button>
      </div>
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="flex items-center gap-2 text-muted">{icon}{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}

export { sameIngredient };
