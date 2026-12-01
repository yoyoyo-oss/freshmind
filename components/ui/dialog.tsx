'use client';
import * as RD from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export function Dialog({ open, onOpenChange, title, description, children, className }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="dialog-overlay" />
        <RD.Content className={cn('dialog-content max-w-lg', className)} aria-describedby={description ? undefined : undefined}>
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <RD.Title className="text-xl font-semibold tracking-tight text-ink">{title}</RD.Title>
              {description ? <RD.Description className="mt-1 text-sm text-muted">{description}</RD.Description> : <RD.Description className="sr-only">{title}</RD.Description>}
            </div>
            <RD.Close aria-label="Close" className="focus-ring -mr-2 -mt-1 rounded-xl p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"><X className="h-5 w-5" /></RD.Close>
          </div>
          {children}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}

export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, onConfirm, destructive, loading }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; description: ReactNode; confirmLabel: string; onConfirm: () => void; destructive?: boolean; loading?: boolean }) {
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="dialog-overlay" />
        <RD.Content className="dialog-content max-w-md">
          <RD.Title className="text-xl font-semibold tracking-tight text-ink">{title}</RD.Title>
          <RD.Description className="mt-2 text-sm leading-relaxed text-muted">{description}</RD.Description>
          <div className="mt-6 flex justify-end gap-2">
            <RD.Close asChild><button className="focus-ring h-11 rounded-btn border border-line px-5 text-sm font-medium hover:bg-canvas">Cancel</button></RD.Close>
            <button disabled={loading} onClick={onConfirm}
              className={cn('focus-ring h-11 rounded-btn px-5 text-sm font-medium text-white transition-all active:scale-[0.98] disabled:opacity-60', destructive ? 'bg-danger hover:bg-[#c85a4f]' : 'bg-brand hover:bg-brand-dark')}>
              {confirmLabel}
            </button>
          </div>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}
