'use client';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import type { Ingredient } from '@/types/ingredient';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { ExpiryBadge } from '@/components/ingredients/expiry-badge';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { formatQty } from '@/lib/utils/units';

export function FridgeGrid({ items }: { items: Ingredient[] }) {
  const ui = useIngredientUI();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
      {items.map((it, i) => (
        <motion.button key={it.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.25) }} whileHover={{ y: -3 }}
          onClick={() => ui.openDetail(it.id)} className="focus-ring flex flex-col items-start gap-3 rounded-card border border-line bg-white p-4 text-left shadow-soft transition-shadow hover:shadow-lift">
          <div className="flex w-full items-start justify-between"><FoodThumb name={it.name} category={it.category} size="lg" /><ExpiryBadge expiry={it.expiry_date} short /></div>
          <div className="min-w-0 w-full">
            <p className="truncate text-base font-semibold">{it.name}</p>
            <p className="tabular text-sm text-muted">{formatQty(it.quantity, it.unit)}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin className="h-3 w-3" />{it.storage_location}</p>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
