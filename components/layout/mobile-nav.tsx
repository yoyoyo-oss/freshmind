'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChefHat, Ellipsis, LayoutDashboard, Refrigerator, ScanLine, BarChart3, Settings, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { isActive } from './sidebar';

const MAIN = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/fridge', label: 'Fridge', icon: Refrigerator },
  { href: '/scan', label: 'Scan', icon: ScanLine },
  { href: '/recipes', label: 'Recipes', icon: ChefHat },
];
const MORE = [
  { href: '/calendar', label: 'Expiry Calendar', icon: CalendarDays },
  { href: '/insights', label: 'Insights', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function MobileNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const moreActive = MORE.some((m) => isActive(path, m.href));
  return (
    <>
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {MAIN.map((n) => {
            const active = isActive(path, n.href);
            const Icon = n.icon;
            const scan = n.href === '/scan';
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={active ? 'page' : undefined} className="focus-ring flex h-16 min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-medium">
                  <span className={cn('flex items-center justify-center rounded-2xl transition-all duration-200', scan ? 'h-10 w-10 bg-brand text-white shadow-soft' : 'h-7 w-7', !scan && (active ? 'text-brand' : 'text-muted'))}><Icon className="h-5 w-5" /></span>
                  <span className={active ? 'text-brand' : 'text-muted'}>{n.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button onClick={() => setOpen(true)} aria-label="More" className="focus-ring flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium">
              <Ellipsis className={cn('h-5 w-5', moreActive ? 'text-brand' : 'text-muted')} />
              <span className={moreActive ? 'text-brand' : 'text-muted'}>More</span>
            </button>
          </li>
        </ul>
      </nav>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink/30 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div role="dialog" aria-label="More navigation" className="fixed inset-x-0 bottom-0 z-50 rounded-t-[28px] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-lift md:hidden"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}>
              <div className="mb-3 flex items-center justify-between"><p className="text-lg font-semibold">More</p><button aria-label="Close" onClick={() => setOpen(false)} className="rounded-xl p-2 hover:bg-canvas"><X className="h-5 w-5" /></button></div>
              <ul className="space-y-1">
                {MORE.map((m) => { const Icon = m.icon; return (
                  <li key={m.href}><Link href={m.href} onClick={() => setOpen(false)} className={cn('flex h-14 items-center gap-3 rounded-2xl px-4 font-medium', isActive(path, m.href) ? 'bg-brand-soft text-brand' : 'hover:bg-canvas')}><Icon className="h-5 w-5" />{m.label}</Link></li>
                ); })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
