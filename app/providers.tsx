'use client';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/toast';
import { FreshMindProvider } from '@/components/providers/freshmind-provider';

export function Providers({ children }: { children: ReactNode }) {
  return <ToastProvider><FreshMindProvider>{children}</FreshMindProvider></ToastProvider>;
}
