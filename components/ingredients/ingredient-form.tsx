'use client';
import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/fields';
import { Badge } from '@/components/ui/badge';
import { CATEGORIES, STORAGE_LOCATIONS, UNITS, type IngredientInput } from '@/types/ingredient';
import { catalogSuggestions, estimateExpiry, findCatalog } from '@/lib/data/catalog';
import { validateIngredientInput, type FieldErrors } from '@/lib/services/inventory-service';
import { UNIT_LABELS } from '@/lib/utils/units';
import { addDays, todayStr } from '@/lib/utils/date';

export function blankIngredient(overrides: Partial<IngredientInput> = {}): IngredientInput {
  const today = todayStr();
  return {
    name: '', category: 'Vegetables', quantity: 1, unit: 'pieces', purchase_date: today, expiry_date: addDays(today, 7),
    expiry_is_estimated: true, storage_location: 'Middle Shelf', image_url: null, confidence: null, ...overrides,
  };
}

interface Props {
  initial: IngredientInput;
  submitLabel: string;
  onSubmit: (v: IngredientInput) => void | Promise<unknown>;
  onCancel?: () => void;
  autoFill?: boolean;
  lockName?: boolean;
}

/** Shared by Add / Edit dialogs and the scan-review editor. Validates before submitting. */
export function IngredientForm({ initial, submitLabel, onSubmit, onCancel, autoFill = true }: Props) {
  const [v, setV] = useState<IngredientInput>(initial);
  const [qty, setQty] = useState(String(initial.quantity));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const suggestions = useMemo(() => catalogSuggestions(), []);

  const set = <K extends keyof IngredientInput>(k: K, val: IngredientInput[K]) => setV((p) => ({ ...p, [k]: val }));

  const onName = (name: string) => {
    setV((p) => {
      const next = { ...p, name };
      const cat = findCatalog(name);
      if (autoFill && cat) {
        next.category = cat.category;
        next.unit = cat.unit;
        next.storage_location = cat.storage;
        if (p.expiry_is_estimated) next.expiry_date = estimateExpiry(name, p.purchase_date);
      }
      return next;
    });
  };
  const onPurchase = (d: string) => setV((p) => ({ ...p, purchase_date: d, expiry_date: p.expiry_is_estimated && d ? estimateExpiry(p.name || 'x', d) : p.expiry_date }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = { ...v, quantity: qty.trim() === '' ? NaN : Number(qty) };
    const errs = validateIngredientInput(candidate);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try { await onSubmit({ ...candidate, name: candidate.name.trim() }); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field label="Ingredient name" error={errors.name}>
        <Input list="fm-ingredients" value={v.name} onChange={(e) => onName(e.target.value)} placeholder="e.g. Tomato" invalid={!!errors.name} autoFocus maxLength={60} />
        <datalist id="fm-ingredients">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantity" error={errors.quantity}>
          <Input inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} invalid={!!errors.quantity} />
        </Field>
        <Field label="Unit" error={errors.unit}>
          <Select value={v.unit} onChange={(e) => set('unit', e.target.value as IngredientInput['unit'])}>
            {UNITS.map((u) => <option key={u} value={u}>{UNIT_LABELS[u].plural[0].toUpperCase() + UNIT_LABELS[u].plural.slice(1)}</option>)}
          </Select>
        </Field>
        <Field label="Category" error={errors.category}>
          <Select value={v.category} onChange={(e) => set('category', e.target.value as IngredientInput['category'])}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
        <Field label="Storage location" error={errors.storage_location}>
          <Select value={v.storage_location} onChange={(e) => set('storage_location', e.target.value as IngredientInput['storage_location'])}>
            {STORAGE_LOCATIONS.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
        <Field label="Purchase date" error={errors.purchase_date}>
          <Input type="date" max={todayStr()} value={v.purchase_date} onChange={(e) => onPurchase(e.target.value)} invalid={!!errors.purchase_date} />
        </Field>
        <Field label="Expiry date" error={errors.expiry_date}
          hint={v.expiry_is_estimated ? <Badge tone="warn" className="px-2 py-0.5 text-[10px]">Estimated</Badge> : <Badge tone="green" className="px-2 py-0.5 text-[10px]">Set by you</Badge>}>
          <Input type="date" value={v.expiry_date} onChange={(e) => setV((p) => ({ ...p, expiry_date: e.target.value, expiry_is_estimated: false }))} invalid={!!errors.expiry_date} />
        </Field>
      </div>
      {v.expiry_is_estimated && (
        <p className="flex items-start gap-2 rounded-xl bg-warn-soft px-3 py-2 text-xs text-[#8a5a14]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          This date is an estimate from typical shelf life, not the real best-before date. Check the package and change it if needed.
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={busy}>{submitLabel}</Button>
      </div>
    </form>
  );
}
