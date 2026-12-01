'use client';
import { motion } from 'framer-motion';
import type { Ingredient, StorageLocation } from '@/types/ingredient';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { getExpiryInfo, STATUS_STYLES } from '@/lib/services/expiry-service';
import { round2 } from '@/lib/utils/units';
import { cn } from '@/lib/utils/cn';

function Tile({ item, index }: { item: Ingredient; index: number }) {
  const ui = useIngredientUI();
  const info = getExpiryInfo(item.expiry_date);
  const s = STATUS_STYLES[info.status];
  const selected = ui.selectedId === item.id;
  return (
    <motion.button layout initial={{ opacity: 0, y: 12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.03, 0.3) }} whileHover={{ y: -5, scale: 1.06 }} whileTap={{ scale: 0.95 }}
      onClick={() => ui.openDetail(item.id)} aria-label={`${item.name}, ${round2(item.quantity)} ${item.unit}, ${info.label}`}
      className="focus-ring group relative flex w-[84px] shrink-0 flex-col items-center gap-1.5 rounded-2xl px-1 pb-1 pt-1.5">
      <span className="relative">
        <FoodThumb name={item.name} category={item.category} size="lg" className={cn('ring-2 ring-offset-2 ring-offset-white transition-shadow duration-200 group-hover:shadow-lift', selected ? 'ring-brand' : s.ring)} />
        <span className="tabular absolute -bottom-1.5 -right-2 flex h-6 min-w-[24px] items-center justify-center rounded-full border border-line bg-white px-1.5 text-[11px] font-semibold shadow-soft">{round2(item.quantity)}</span>
        {(info.status === 'expired' || info.status === 'critical' || info.status === 'soon') && <span className={cn('absolute -left-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white', s.dot)} />}
      </span>
      <span className="mt-1 w-full truncate text-center text-xs font-medium text-ink">{item.name}</span>
      <span className={cn('text-[10px] font-medium leading-none', s.text)}>{info.short}</span>
    </motion.button>
  );
}

function Shelf({ label, items, className, drawer }: { label: string; items: Ingredient[]; className?: string; drawer?: boolean }) {
  return (
    <div className={cn('relative', className)}>
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand/70">{label}</span>
        <span className="text-[11px] text-muted">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
      </div>
      <div className={cn('flex min-h-[112px] flex-wrap content-end gap-x-3 gap-y-3 px-1 pb-3', drawer && 'rounded-2xl bg-white/60 p-3 shadow-[inset_0_2px_8px_rgba(49,92,69,0.06)]')}>
        {items.length === 0 && <span className="self-center px-2 text-xs text-muted/80">Empty shelf</span>}
        {items.map((it, i) => <Tile key={it.id} item={it} index={i} />)}
      </div>
      {drawer ? (
        <div className="mx-auto mt-1 h-2 w-24 rounded-full bg-brand-sage/60" aria-hidden />
      ) : (
        <div className="glass-shelf" aria-hidden />
      )}
    </div>
  );
}

export function FridgeVisual({ items }: { items: Ingredient[] }) {
  const by = (loc: StorageLocation) => items.filter((i) => i.storage_location === loc);
  const attention = items.filter((i) => getExpiryInfo(i.expiry_date).days <= 3).length;
  return (
    <div className="fridge-shell rounded-[40px] border border-[#D4DDD1] p-3 shadow-lift sm:p-5">
      <div className="mb-3 flex items-center justify-between px-3 pt-1">
        <div className="flex items-center gap-2 text-xs font-medium text-brand/80">
          <span className={cn('h-2 w-2 rounded-full', attention ? 'bg-warn' : 'bg-brand-sage')} />
          {items.length} items · {attention ? `${attention} need attention` : 'all fresh'}
        </div>
        <div className="h-1.5 w-16 rounded-full bg-brand-sage/50" aria-hidden />
      </div>
      <div className="grid gap-3 lg:grid-cols-[1fr_250px]">
        <div className="fridge-inner relative space-y-2 rounded-[30px] border border-white/80 p-4 sm:p-6">
          <Shelf label="Top Shelf" items={by('Top Shelf')} />
          <Shelf label="Middle Shelf" items={by('Middle Shelf')} />
          <Shelf label="Bottom Shelf" items={by('Bottom Shelf')} />
          <Shelf label="Crisper Drawer" items={by('Crisper Drawer')} drawer className="pt-2" />
        </div>
        <div className="fridge-inner relative rounded-[30px] border border-white/80 p-4 sm:p-5">
          <div className="absolute inset-y-8 left-0 hidden w-1.5 rounded-r-full bg-brand-sage/50 lg:block" aria-hidden />
          <Shelf label="Door" items={by('Door')} />
          <p className="mt-3 px-1 text-[11px] leading-relaxed text-muted">Eggs, drinks and sauces live in the door — tap any item for details.</p>
        </div>
      </div>
    </div>
  );
}
