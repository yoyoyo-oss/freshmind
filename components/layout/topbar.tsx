'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCircle2 } from 'lucide-react';
import { Logo } from './sidebar';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useExpiry } from '@/hooks/useExpiry';
import { useIngredientUI } from '@/components/ingredients/ingredient-ui';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { STATUS_STYLES } from '@/lib/services/expiry-service';
import { formatToday } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';

export function Topbar() {
  const { profile } = useFreshMind();
  const [today, setToday] = useState('');
  useEffect(() => { setToday(formatToday()); }, []);
  return (
    <header className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
      <div className="md:hidden"><Logo /></div>
      <p className="hidden text-sm font-medium text-muted md:block" suppressHydrationWarning>{today}</p>
      <div className="flex items-center gap-2">
        <p className="mr-1 text-xs text-muted md:hidden" suppressHydrationWarning>{today}</p>
        <Notifications />
        <Link href="/settings" aria-label="Your profile" className="focus-ring flex h-10 w-10 items-center justify-center rounded-full bg-brand-sage text-sm font-semibold text-brand-dark transition-transform hover:scale-105">
          {profile.name.slice(0, 1).toUpperCase()}
        </Link>
      </div>
    </header>
  );
}

function Notifications() {
  const { alerts } = useExpiry();
  const ui = useIngredientUI();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);
  const urgent = alerts.filter((a) => a.info.alert === 'highest' || a.info.alert === 'high').length;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-label={`Notifications${alerts.length ? `, ${alerts.length} alerts` : ''}`} aria-expanded={open}
        className="focus-ring relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white transition-colors hover:bg-brand-soft">
        <Bell className="h-[18px] w-[18px]" />
        {urgent > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">{urgent}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 z-50 w-[min(92vw,360px)] overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-line px-5 py-4"><p className="font-semibold">Reminders</p><span className="text-xs text-muted">{alerts.length} need attention</span></div>
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-10 text-center"><CheckCircle2 className="mb-2 h-8 w-8 text-brand" /><p className="font-medium">All fresh!</p><p className="text-sm text-muted">Nothing is about to expire.</p></div>
            ) : (
              <ul className="max-h-[360px] divide-y divide-line overflow-y-auto">
                {alerts.slice(0, 8).map(({ ingredient, info }) => {
                  const s = STATUS_STYLES[info.status];
                  return (
                    <li key={ingredient.id}>
                      <button onClick={() => { setOpen(false); ui.openDetail(ingredient.id); }} className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-canvas">
                        <FoodThumb name={ingredient.name} category={ingredient.category} size="sm" />
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{ingredient.name}</span><span className={cn('text-xs', s.text)}>{info.label}</span></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <Link href="/calendar" onClick={() => setOpen(false)} className="block border-t border-line px-5 py-3 text-center text-sm font-medium text-brand hover:bg-brand-soft">Open Expiry Calendar</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
