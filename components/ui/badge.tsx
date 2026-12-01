import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export function Badge({ className, tone = 'neutral', ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: 'neutral' | 'green' | 'warn' | 'danger' | 'outline' }) {
  const tones = {
    neutral: 'bg-canvas text-muted',
    green: 'bg-brand-soft text-brand',
    warn: 'bg-warn-soft text-[#B9751F]',
    danger: 'bg-danger-soft text-danger',
    outline: 'border border-line bg-white text-muted',
  };
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', tones[tone], className)} {...props} />;
}
