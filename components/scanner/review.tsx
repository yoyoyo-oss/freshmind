'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Info, Pencil, Trash2 } from 'lucide-react';
import type { IngredientInput } from '@/types/ingredient';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { FoodThumb } from '@/components/ingredients/food-thumb';
import { IngredientForm } from '@/components/ingredients/ingredient-form';
import { ExpiryBadge } from '@/components/ingredients/expiry-badge';
import { validateIngredientInput } from '@/lib/services/inventory-service';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { sameIngredient } from '@/lib/data/catalog';
import { formatQty } from '@/lib/utils/units';
import { cn } from '@/lib/utils/cn';

export interface Draft { tid: string; input: IngredientInput }

export function Review({ drafts, setDrafts, notes, scenario, saving, onSave, onCancel }: {
  drafts: Draft[]; setDrafts: (d: Draft[]) => void; notes: string[]; scenario?: string; saving: boolean; onSave: () => void; onCancel: () => void;
}) {
  const { ingredients } = useFreshMind();
  const [editing, setEditing] = useState<string | null>(null);
  const invalid = useMemo(() => new Set(drafts.filter((d) => Object.keys(validateIngredientInput(d.input)).length).map((d) => d.tid)), [drafts]);
  const edit = drafts.find((d) => d.tid === editing);

  return (
    <div className="pb-28">
      <div className="mb-5 rounded-2xl bg-brand-soft p-4 text-sm text-brand-dark">
        <p className="flex items-start gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0" /><span>
          We found <b>{drafts.length}</b> ingredient{drafts.length === 1 ? '' : 's'}{scenario ? ` — ${scenario}` : ''}. AI results are a first guess: please check names, quantities and dates before saving. Expiry dates are <b>estimates</b> based on typical shelf life, not what is printed on the package.
        </span></p>
        {notes.length > 0 && <ul className="mt-2 list-disc space-y-0.5 pl-10 text-xs text-brand-dark/80">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial>
          {drafts.map(({ tid, input }, i) => {
            const conf = input.confidence ?? 1;
            const low = conf < 0.75;
            const dup = ingredients.find((x) => sameIngredient(x.name, input.name));
            return (
              <motion.div key={tid} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25, delay: i * 0.04 }}
                className={cn('rounded-card border bg-white p-4 shadow-soft', invalid.has(tid) ? 'border-danger' : low ? 'border-warn/60' : 'border-line')}>
                <div className="flex items-start gap-3">
                  <FoodThumb name={input.name} category={input.category} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold">{input.name || 'Unnamed'}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5"><Badge tone="green">{input.category}</Badge><span className="tabular text-sm font-medium">{formatQty(input.quantity, input.unit)}</span></div>
                  </div>
                  <div className="flex gap-0.5">
                    <button onClick={() => setEditing(tid)} aria-label={`Edit ${input.name}`} className="focus-ring rounded-xl p-2 text-muted transition-colors hover:bg-brand-soft hover:text-brand"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => setDrafts(drafts.filter((d) => d.tid !== tid))} aria-label={`Remove ${input.name}`} className="focus-ring rounded-xl p-2 text-muted transition-colors hover:bg-danger-soft hover:text-danger"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-xs"><span className="text-muted">Confidence</span><span className={cn('tabular font-semibold', low ? 'text-[#B9751F]' : 'text-brand')}>{Math.round(conf * 100)}%</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-canvas"><div className={cn('h-full rounded-full', low ? 'bg-warn' : 'bg-brand')} style={{ width: `${conf * 100}%` }} /></div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                  <ExpiryBadge expiry={input.expiry_date} short />{input.expiry_is_estimated && <Badge tone="warn">Estimated</Badge>}<span className="text-muted">· {input.storage_location}</span>
                </div>
                {low && <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-warn-soft px-3 py-2 text-xs text-[#8a5a14]"><AlertTriangle className="h-3.5 w-3.5 shrink-0" />Not sure about this one — please verify.</p>}
                {dup && <p className="mt-2 text-xs text-muted">You already have {formatQty(dup.quantity, dup.unit)} — this will be added as a new batch.</p>}
                {invalid.has(tid) && <p className="mt-2 text-xs text-danger">Some details need fixing — tap edit.</p>}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-line bg-white/90 px-4 py-3 backdrop-blur-xl md:bottom-0 md:left-[248px]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 lg:px-6">
          <Button variant="ghost" onClick={onCancel}>Start over</Button>
          <Button size="lg" onClick={onSave} loading={saving} disabled={drafts.length === 0}>Add {drafts.length} Ingredient{drafts.length === 1 ? '' : 's'} to My Fridge</Button>
        </div>
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEditing(null)} title="Edit ingredient" description="Correct anything the AI got wrong.">
        {edit && <IngredientForm key={edit.tid} autoFill={false} initial={edit.input} submitLabel="Save" onCancel={() => setEditing(null)}
          onSubmit={(v) => { setDrafts(drafts.map((d) => (d.tid === edit.tid ? { ...d, input: { ...v, confidence: d.input.confidence } } : d))); setEditing(null); }} />}
      </Dialog>
    </div>
  );
}
