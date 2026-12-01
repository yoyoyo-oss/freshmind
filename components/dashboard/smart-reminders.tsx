'use client';
import { AlertTriangle, BellRing, Clock3 } from 'lucide-react';
import { Card, SectionTitle } from '@/components/ui/card';
import { useExpiry } from '@/hooks/useExpiry';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { cn } from '@/lib/utils/cn';
import type { AlertPriority } from '@/types/ingredient';

const META: Record<Exclude<AlertPriority, 'normal'>, { title: string; hint: string; tone: string; icon: typeof AlertTriangle }> = {
  highest: { title: 'Highest priority', hint: 'Expired or expiring within 24 hours', tone: 'bg-danger-soft text-danger', icon: AlertTriangle },
  high: { title: 'High priority', hint: 'Expiring in 2–3 days', tone: 'bg-warn-soft text-[#B9751F]', icon: BellRing },
  medium: { title: 'Medium priority', hint: 'Expiring in 4–5 days', tone: 'bg-[#F6F3DE] text-[#8A7A2E]', icon: Clock3 },
};

export function SmartReminders() {
  const { alerts } = useExpiry();
  const ui = useIngredientUI();
  const groups = (['highest', 'high', 'medium'] as const).map((k) => ({ k, items: alerts.filter((a) => a.info.alert === k) })).filter((g) => g.items.length);
  return (
    <section>
      <SectionTitle title="Smart reminders" subtitle="Generated live from your fridge records" />
      {groups.length === 0 ? (
        <Card className="p-6 text-sm text-muted">No reminders right now — everything is fresh. 🌿</Card>
      ) : (
        <Card className="divide-y divide-line">
          {groups.map(({ k, items }) => {
            const m = META[k]; const Icon = m.icon;
            return (
              <div key={k} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 sm:w-64">
                  <span className={cn('flex h-10 w-10 items-center justify-center rounded-2xl', m.tone)}><Icon className="h-5 w-5" /></span>
                  <div><p className="text-sm font-semibold">{m.title}</p><p className="text-xs text-muted">{m.hint}</p></div>
                </div>
                <div className="flex flex-1 flex-wrap gap-2">
                  {items.map(({ ingredient, info }) => (
                    <button key={ingredient.id} onClick={() => ui.openDetail(ingredient.id)} className="focus-ring flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-sm transition-colors hover:border-brand-sage hover:bg-brand-soft">
                      <FoodThumb name={ingredient.name} category={ingredient.category} size="xs" className="!rounded-full" />
                      <span className="font-medium">{ingredient.name}</span><span className="text-xs text-muted">{info.short}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </section>
  );
}
