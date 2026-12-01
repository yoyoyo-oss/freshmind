'use client';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Dialog, ConfirmDialog } from '@/components/ui/dialog';
import { IngredientForm, blankIngredient } from './ingredient-form';
import { IngredientDetailPanel } from './ingredient-detail-panel';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useToast } from '@/components/ui/toast';
import type { Ingredient, IngredientInput } from '@/types/ingredient';
import { addDays, todayStr } from '@/lib/utils/date';

interface Api {
  openDetail(id: string): void;
  closeDetail(): void;
  openAdd(defaults?: Partial<IngredientInput>): void;
  openEdit(id: string): void;
  confirmDelete(id: string): void;
  selectedId: string | null;
}
const Ctx = createContext<Api | null>(null);

export function IngredientUIProvider({ children }: { children: ReactNode }) {
  const store = useFreshMind();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [add, setAdd] = useState<{ open: boolean; defaults?: Partial<IngredientInput> }>({ open: false });
  const [editId, setEditId] = useState<string | null>(null);
  const [delId, setDelId] = useState<string | null>(null);

  const api = useMemo<Api>(() => ({
    selectedId,
    openDetail: setSelectedId,
    closeDetail: () => setSelectedId(null),
    openAdd: (defaults) => setAdd({ open: true, defaults }),
    openEdit: setEditId,
    confirmDelete: setDelId,
  }), [selectedId]);

  const editing: Ingredient | undefined = editId ? store.ingredients.find((i) => i.id === editId) : undefined;
  const deleting: Ingredient | undefined = delId ? store.ingredients.find((i) => i.id === delId) : undefined;

  const onAdd = useCallback(async (input: IngredientInput) => {
    const r = await store.addIngredient(input);
    if (r.ok) { toast.success(`${input.name} added to your fridge`); setAdd({ open: false }); }
    else toast.error('Could not add ingredient', r.error);
  }, [store, toast]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <IngredientDetailPanel />
      <Dialog open={add.open} onOpenChange={(o) => !o && setAdd({ open: false })} title="Add ingredient" description="Add something new to your fridge.">
        {add.open && <IngredientForm initial={blankIngredient(add.defaults)} submitLabel="Add to fridge" onSubmit={onAdd} onCancel={() => setAdd({ open: false })} />}
      </Dialog>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditId(null)} title="Edit ingredient" description="Update quantity, dates or storage.">
        {editing && (
          <IngredientForm
            key={editing.id}
            autoFill={false}
            initial={{ name: editing.name, category: editing.category, quantity: editing.quantity, unit: editing.unit, purchase_date: editing.purchase_date, expiry_date: editing.expiry_date, expiry_is_estimated: editing.expiry_is_estimated, storage_location: editing.storage_location, image_url: editing.image_url, confidence: editing.confidence }}
            submitLabel="Save changes"
            onCancel={() => setEditId(null)}
            onSubmit={async (v) => {
              const r = await store.updateIngredient(editing.id, v);
              if (r.ok) { toast.success('Ingredient updated'); setEditId(null); } else toast.error('Could not update', r.error);
            }}
          />
        )}
      </Dialog>
      <ConfirmDialog
        open={!!deleting} onOpenChange={(o) => !o && setDelId(null)} destructive
        title={`Delete ${deleting?.name ?? 'ingredient'}?`}
        description="This removes it from your fridge. It will not count as used or wasted food in your insights."
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleting) return;
          const name = deleting.name;
          const r = await store.deleteIngredient(deleting.id);
          setDelId(null);
          if (r.ok) { toast.success(`${name} deleted`); if (selectedId === deleting.id) setSelectedId(null); } else toast.error('Could not delete', r.error);
        }}
      />
    </Ctx.Provider>
  );
}

export function useIngredientUI(): Api {
  const c = useContext(Ctx);
  if (!c) throw new Error('useIngredientUI must be inside IngredientUIProvider');
  return c;
}

export { addDays, todayStr };
