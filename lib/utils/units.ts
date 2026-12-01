import type { Unit } from '@/types/ingredient';
import { findCatalog } from '@/lib/data/catalog';

export const UNIT_LABELS: Record<Unit, { singular: string; plural: string; short: string }> = {
  pieces: { singular: 'piece', plural: 'pieces', short: 'pcs' },
  grams: { singular: 'gram', plural: 'grams', short: 'g' },
  kilograms: { singular: 'kilogram', plural: 'kilograms', short: 'kg' },
  milliliters: { singular: 'milliliter', plural: 'milliliters', short: 'ml' },
  liters: { singular: 'liter', plural: 'liters', short: 'L' },
  bottles: { singular: 'bottle', plural: 'bottles', short: 'bottles' },
  packs: { singular: 'pack', plural: 'packs', short: 'packs' },
};

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const round4 = (n: number) => Math.round(n * 10000) / 10000;

export function fmtNum(n: number): string {
  const r = round2(n);
  return Number.isInteger(r) ? String(r) : String(r);
}

export function formatQty(q: number, unit: Unit): string {
  const r = round2(q);
  const label = r === 1 ? UNIT_LABELS[unit].singular : UNIT_LABELS[unit].plural;
  return `${fmtNum(r)} ${label}`;
}

/** Weight (g) of a quantity. Liquids are treated as 1 ml ≈ 1 g. */
export function toGrams(name: string, qty: number, unit: Unit): number {
  const cat = findCatalog(name);
  switch (unit) {
    case 'grams':
    case 'milliliters':
      return qty;
    case 'kilograms':
    case 'liters':
      return qty * 1000;
    case 'pieces':
      return qty * (cat?.pieceG ?? 100);
    case 'packs':
      return qty * (cat?.packG ?? 250);
    case 'bottles':
      return qty * (cat?.bottleMl ?? 1000);
  }
}

/** Convert between units for a specific ingredient (e.g. 200 ml milk -> 0.2 bottles). */
export function convertQty(name: string, qty: number, from: Unit, to: Unit): number {
  if (from === to) return qty;
  const per = toGrams(name, 1, to);
  return per > 0 ? toGrams(name, qty, from) / per : qty;
}

/** Sensible +/- step for quantity steppers */
export function unitStep(unit: Unit): number {
  switch (unit) {
    case 'grams':
    case 'milliliters':
      return 100;
    case 'kilograms':
    case 'liters':
      return 0.5;
    default:
      return 1;
  }
}
