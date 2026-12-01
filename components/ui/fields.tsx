'use client';
import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const base = 'focus-ring h-11 w-full rounded-btn border bg-white px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(({ className, invalid, ...p }, ref) => (
  <input ref={ref} aria-invalid={invalid || undefined} className={cn(base, invalid ? 'border-danger' : 'border-line hover:border-brand-sage', className)} {...p} />
));
Input.displayName = 'Input';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(({ className, invalid, children, ...p }, ref) => (
  <div className="relative">
    <select ref={ref} aria-invalid={invalid || undefined} className={cn(base, 'appearance-none pr-9', invalid ? 'border-danger' : 'border-line hover:border-brand-sage', className)} {...p}>{children}</select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
  </div>
));
Select.displayName = 'Select';

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-ink/80">
        <span>{label}</span>
        {hint}
      </span>
      {children}
      {error && <span role="alert" className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: ReactNode }[]; className?: string }) {
  return (
    <div role="tablist" className={cn('inline-flex rounded-xl border border-line bg-white p-1', className)}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cn('focus-ring flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-all duration-200', value === o.value ? 'bg-brand text-white shadow-soft' : 'text-muted hover:text-ink')}>
          {o.icon}<span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={cn('focus-ring h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-all duration-200', active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-muted hover:border-brand-sage hover:text-ink')}>
      {children}
    </button>
  );
}
