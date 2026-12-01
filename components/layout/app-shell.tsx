'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Sidebar } from './sidebar';
import { MobileNav } from './mobile-nav';
import { Topbar } from './topbar';
import { ErrorBoundary } from './error-boundary';
import { IngredientUIProvider } from '@/components/ingredients/ingredient-ui';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { PageSkeleton } from '@/components/ui/misc';
import { cn } from '@/lib/utils/cn';

const KEY = 'freshmind:sidebar';

function Shell({ children }: { children: ReactNode }) {
  const { ready } = useFreshMind();
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => { try { setCollapsed(localStorage.getItem(KEY) === '1'); } catch {} }, []);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem(KEY, c ? '0' : '1'); } catch {} return !c; });
  return (
    <div className="min-h-screen">
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className={cn('transition-[padding] duration-300', collapsed ? 'md:pl-[76px]' : 'md:pl-[248px]')}>
        <main className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-5 sm:px-6 md:pb-12 md:pt-6 lg:px-10">
          <Topbar />
          <ErrorBoundary>{ready ? children : <PageSkeleton />}</ErrorBoundary>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return <IngredientUIProvider><Shell>{children}</Shell></IngredientUIProvider>;
}
