'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Ingredient } from '@/types/ingredient';
import { addDays, formatMonthYear, toDateStr, todayStr } from '@/lib/utils/date';
import { getExpiryInfo } from '@/lib/services/expiry-service';
import { emojiFor } from '@/lib/data/catalog';
import { cn } from '@/lib/utils/cn';

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function dotColor(date: string) {
  const s = getExpiryInfo(date).status;
  return s === 'expired' || s === 'critical' ? 'bg-danger' : s === 'soon' || s === 'watch' ? 'bg-warn' : 'bg-brand-sage';
}

export function MonthCalendar({ year, month, onMonth, selected, onSelect, byDate }: {
  year: number; month: number; onMonth: (y: number, m: number) => void; selected: string; onSelect: (d: string) => void; byDate: Map<string, Ingredient[]>;
}) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = addDays(toDateStr(first), -offset);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const today = todayStr();
  const prev = () => (month === 0 ? onMonth(year - 1, 11) : onMonth(year, month - 1));
  const next = () => (month === 11 ? onMonth(year + 1, 0) : onMonth(year, month + 1));

  return (
    <div className="rounded-card border border-line bg-white p-4 shadow-soft sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">{formatMonthYear(year, month)}</h2>
        <div className="flex items-center gap-1">
          <button onClick={() => { const d = new Date(); onMonth(d.getFullYear(), d.getMonth()); onSelect(today); }} className="focus-ring mr-1 h-9 rounded-xl border border-line px-3 text-sm font-medium hover:bg-brand-soft">Today</button>
          <button onClick={prev} aria-label="Previous month" className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-line hover:bg-brand-soft"><ChevronLeft className="h-4 w-4" /></button>
          <button onClick={next} aria-label="Next month" className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border border-line hover:bg-brand-soft"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">{DOW.map((d) => <div key={d} className="py-2">{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d) => {
          const inMonth = new Date(d.replace(/-/g, '/')).getMonth() === month;
          const items = byDate.get(d) ?? [];
          const isSel = d === selected;
          return (
            <button key={d} onClick={() => onSelect(d)} aria-label={`${d}, ${items.length} item${items.length === 1 ? '' : 's'} expiring`} aria-pressed={isSel}
              className={cn('focus-ring relative flex aspect-square min-h-[48px] flex-col items-center justify-start gap-0.5 rounded-2xl p-1 text-sm transition-all duration-150 sm:aspect-[1/0.9] sm:p-2',
                isSel ? 'bg-brand text-white shadow-soft' : 'hover:bg-brand-soft', !inMonth && !isSel && 'text-muted/40', d === today && !isSel && 'ring-2 ring-brand/40')}>
              <span className="tabular font-medium">{Number(d.slice(8))}</span>
              {items.length > 0 && (
                <span className="flex flex-wrap items-center justify-center gap-0.5">
                  {items.slice(0, 3).map((it) => <span key={it.id} className={cn('h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2', isSel ? 'bg-white' : dotColor(d))} />)}
                  {items.length > 3 && <span className="text-[9px] leading-none">+{items.length - 3}</span>}
                </span>
              )}
              {items.length > 0 && <span className="hidden text-sm leading-none sm:block" aria-hidden>{emojiFor(items[0].name)}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-sage" />Fresh</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-warn" />Expiring soon</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-danger" />Expired / today</span>
      </div>
    </div>
  );
}
