'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronsLeft, ChevronsRight, Leaf } from 'lucide-react';
import { NAV, SETTINGS_NAV } from './nav';
import { cn } from '@/lib/utils/cn';
import { useFreshMind } from '@/components/providers/freshmind-provider';

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="focus-ring flex items-center gap-2.5 rounded-xl" aria-label="FreshMind home">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-soft"><Leaf className="h-5 w-5" /></span>
      {!compact && <span className="text-xl font-semibold tracking-tight text-ink">Fresh<span className="text-brand">Mind</span></span>}
    </Link>
  );
}

export function isActive(path: string, href: string) {
  return path === href || (href !== '/dashboard' && path.startsWith(href));
}

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const path = usePathname();
  const { profile } = useFreshMind();
  return (
    <aside className={cn('fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-white/80 px-3 py-5 backdrop-blur-xl transition-[width] duration-300 md:flex', collapsed ? 'w-[76px]' : 'w-[248px]')}>
      <div className={cn('mb-8 flex items-center px-2', collapsed ? 'justify-center' : 'justify-between')}>
        <Logo compact={collapsed} />
      </div>
      <nav className="flex-1 space-y-1" aria-label="Main">
        {NAV.map((n) => <NavLink key={n.href} item={n} active={isActive(path, n.href)} collapsed={collapsed} />)}
      </nav>
      <div className="space-y-1 border-t border-line pt-4">
        <NavLink item={SETTINGS_NAV} active={isActive(path, '/settings')} collapsed={collapsed} />
        <Link href="/settings" className={cn('focus-ring mt-2 flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-brand-soft', collapsed && 'justify-center')} title={profile.name}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-sage text-sm font-semibold text-brand-dark">{profile.name.slice(0, 1).toUpperCase()}</span>
          {!collapsed && (
            <span className="min-w-0 text-left">
              <span className="block truncate text-sm font-medium">{profile.name}</span>
              <span className="block truncate text-xs text-muted">{profile.email}</span>
            </span>
          )}
        </Link>
        <button onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className={cn('focus-ring mt-1 flex h-10 w-full items-center gap-3 rounded-2xl px-3 text-sm text-muted transition-colors hover:bg-brand-soft hover:text-ink', collapsed && 'justify-center px-0')}>
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" /><span>Collapse</span></>}
        </button>
      </div>
    </aside>
  );
}

function NavLink({ item, active, collapsed }: { item: (typeof NAV)[number]; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} title={collapsed ? item.label : undefined} aria-current={active ? 'page' : undefined}
      className={cn('focus-ring relative flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition-colors duration-200', collapsed && 'justify-center px-0', active ? 'text-brand' : 'text-muted hover:bg-brand-soft/70 hover:text-ink')}>
      {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-2xl bg-brand-soft" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
      <Icon className="relative h-5 w-5 shrink-0" />
      {!collapsed && <span className="relative">{item.label}</span>}
    </Link>
  );
}
