'use client';
import { useMemo, useState } from 'react';
import { CalendarDays, History } from 'lucide-react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { PageHeader, Card, SectionTitle } from '@/components/ui/card';
import { Segmented } from '@/components/ui/fields';
import { MonthCalendar } from '@/components/calendar/month-calendar';
import { DayPanel } from '@/components/calendar/day-panel';
import { groupByExpiryDate } from '@/lib/services/expiry-service';
import { addDays, daysUntil, formatShort, logDateStr, todayStr } from '@/lib/utils/date';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { ExpiryBadge } from '@/components/ingredients/expiry-badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/misc';
import { formatQty } from '@/lib/utils/units';
import { useToast } from '@/components/ui/toast';

export default function CalendarPage() {
  const { ingredients, logs, discardExpired } = useFreshMind();
  const ui = useIngredientUI();
  const toast = useToast();
  const now = new Date();
  const [tab, setTab] = useState<'calendar' | 'history'>('calendar');
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(todayStr());
  const byDate = useMemo(() => groupByExpiryDate(ingredients), [ingredients]);
  const today = todayStr();
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const expiredNow = ingredients.filter((i) => daysUntil(i.expiry_date) < 0);
  const expiredLogs = logs.filter((l) => l.action === 'expired').slice(0, 30);

  return (
    <div>
      <PageHeader title="Expiry Calendar" subtitle="See what expires when — and use it in time."
        actions={<Segmented value={tab} onChange={setTab} options={[{ value: 'calendar', label: 'Calendar', icon: <CalendarDays className="h-4 w-4" /> }, { value: 'history', label: 'Expired history', icon: <History className="h-4 w-4" /> }]} />} />

      {tab === 'calendar' ? (
        <div className="space-y-6">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-7 sm:px-0">
            {week.map((d, i) => {
              const n = byDate.get(d)?.length ?? 0;
              return (
                <button key={d} onClick={() => { setSelected(d); const dt = new Date(d.replace(/-/g, '/')); setYm({ y: dt.getFullYear(), m: dt.getMonth() }); }}
                  className={`focus-ring min-w-[84px] rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft ${selected === d ? 'border-brand bg-brand-soft' : 'border-line bg-white'}`}>
                  <p className="text-xs text-muted">{i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatShort(d)}</p>
                  <p className="tabular mt-1 text-2xl font-semibold">{n}</p><p className="text-xs text-muted">expiring</p>
                </button>
              );
            })}
          </div>
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <MonthCalendar year={ym.y} month={ym.m} onMonth={(y, m) => setYm({ y, m })} selected={selected} onSelect={(d) => { setSelected(d); const dt = new Date(d.replace(/-/g, '/')); if (dt.getMonth() !== ym.m) setYm({ y: dt.getFullYear(), m: dt.getMonth() }); }} byDate={byDate} />
            <DayPanel date={selected} items={byDate.get(selected) ?? []} />
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <section>
            <SectionTitle title="Expired right now" subtitle="Still in your fridge — discard them to keep your records accurate" />
            {expiredNow.length === 0 ? <EmptyState emoji="✨" title="Nothing has expired" description="Great job keeping things fresh." /> : (
              <Card className="divide-y divide-line">
                {expiredNow.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 p-4">
                    <button onClick={() => ui.openDetail(it.id)} className="focus-ring flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left"><FoodThumb name={it.name} category={it.category} size="sm" /><span className="min-w-0"><span className="block truncate font-medium">{it.name}</span><span className="text-sm text-muted">{formatQty(it.quantity, it.unit)}</span></span></button>
                    <ExpiryBadge expiry={it.expiry_date} />
                    <Button size="sm" variant="dangerSoft" onClick={async () => { const r = await discardExpired(it.id); if (r.ok) toast.info(`${it.name} discarded`); }}>Discard</Button>
                  </div>
                ))}
              </Card>
            )}
          </section>
          <section>
            <SectionTitle title="Expired history" subtitle="Food that went past its date" />
            {expiredLogs.length === 0 ? <EmptyState emoji="📜" title="No history yet" description="Discarded expired food will appear here." /> : (
              <Card className="divide-y divide-line">
                {expiredLogs.map((l) => (
                  <div key={l.id} className="flex items-center gap-3 p-4">
                    <FoodThumb name={l.ingredient_name} category={l.category} size="sm" />
                    <div className="min-w-0 flex-1"><p className="truncate font-medium">{l.ingredient_name}</p><p className="text-sm text-muted">{formatQty(l.quantity_changed, l.unit)} · {formatShort(logDateStr(l.created_at))}</p></div>
                    {l.is_demo && <span className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted">Sample</span>}
                  </div>
                ))}
              </Card>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
