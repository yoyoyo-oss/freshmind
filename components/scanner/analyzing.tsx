'use client';
import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { ProgressBar } from '@/components/ui/misc';
import { cn } from '@/lib/utils/cn';

export const STAGES = ['Analyzing image...', 'Detecting ingredients...', 'Identifying food categories...', 'Preparing your fridge inventory...'];

export function Analyzing({ stage, previewUrl }: { stage: number; previewUrl: string | null }) {
  const pct = Math.min(96, ((stage + 0.5) / STAGES.length) * 100);
  return (
    <div className="mx-auto grid max-w-3xl gap-6 rounded-[28px] border border-line bg-white p-5 shadow-soft sm:p-8 md:grid-cols-2 md:items-center" role="status" aria-live="polite">
      <div className="relative overflow-hidden rounded-3xl bg-canvas">
        {previewUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={previewUrl} alt="" className="aspect-[4/3] w-full object-cover opacity-90" />}
        <motion.div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-brand-sage/40 to-transparent" initial={{ top: '-20%' }} animate={{ top: ['-20%', '100%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Reading your fridge…</h2>
        <ProgressBar value={pct} className="mt-4" />
        <ul className="mt-5 space-y-3">
          {STAGES.map((s, i) => (
            <li key={s} className={cn('flex items-center gap-3 text-sm transition-colors duration-300', i <= stage ? 'text-ink' : 'text-muted/60')}>
              <span className={cn('flex h-6 w-6 items-center justify-center rounded-full', i < stage ? 'bg-brand text-white' : i === stage ? 'bg-brand-soft text-brand' : 'bg-canvas')}>
                {i < stage ? <Check className="h-3.5 w-3.5" /> : i === stage ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              </span>{s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
