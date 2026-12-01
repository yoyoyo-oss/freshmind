'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';

function Count({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const c = animate(prev.current, value, { duration: 0.6, ease: 'easeOut', onUpdate: (v) => setShown(v) });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  return <>{shown.toFixed(decimals)}</>;
}

export function StatCard({ icon, label, value, decimals = 0, suffix, caption, tone = 'default' }: { icon: ReactNode; label: string; value: number; decimals?: number; suffix?: string; caption: string; tone?: 'default' | 'warn' | 'green' }) {
  return (
    <Card className="group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:p-6">
      <div className={cn('mb-4 flex h-10 w-10 items-center justify-center rounded-2xl', tone === 'warn' ? 'bg-warn-soft text-warn' : 'bg-brand-soft text-brand')}>{icon}</div>
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="tabular mt-1 flex items-baseline gap-1 text-4xl font-semibold tracking-tight text-ink">
        <Count value={value} decimals={decimals} />{suffix && <span className="text-lg font-medium text-muted">{suffix}</span>}
      </p>
      <p className="mt-1 text-sm text-muted">{caption}</p>
    </Card>
  );
}
