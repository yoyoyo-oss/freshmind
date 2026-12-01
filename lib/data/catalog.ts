import type { Category, StorageLocation, Unit } from '@/types/ingredient';
import { addDays } from '@/lib/utils/date';

export interface CatalogItem {
  name: string;
  emoji: string;
  category: Category;
  unit: Unit;
  shelfLifeDays: number; // typical, refrigerated — an ESTIMATE only
  storage: StorageLocation;
  pieceG?: number;
  packG?: number;
  bottleMl?: number;
  usdPerKg: number; // rough value used for "estimated money saved"
  aliases?: string[];
}

export const CATALOG: CatalogItem[] = [
  { name: 'Tomato', emoji: '🍅', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 7, storage: 'Middle Shelf', pieceG: 120, usdPerKg: 4 },
  { name: 'Eggs', emoji: '🥚', category: 'Eggs', unit: 'pieces', shelfLifeDays: 21, storage: 'Door', pieceG: 55, usdPerKg: 4, aliases: ['egg'] },
  { name: 'Milk', emoji: '🥛', category: 'Dairy', unit: 'bottles', shelfLifeDays: 7, storage: 'Door', bottleMl: 1000, usdPerKg: 1.3 },
  { name: 'Carrot', emoji: '🥕', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 21, storage: 'Crisper Drawer', pieceG: 80, usdPerKg: 1.6 },
  { name: 'Potato', emoji: '🥔', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 30, storage: 'Bottom Shelf', pieceG: 170, usdPerKg: 1.8 },
  { name: 'Onion', emoji: '🧅', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 30, storage: 'Middle Shelf', pieceG: 150, usdPerKg: 1.5 },
  { name: 'Spinach', emoji: '🥬', category: 'Vegetables', unit: 'packs', shelfLifeDays: 5, storage: 'Crisper Drawer', packG: 200, usdPerKg: 9 },
  { name: 'Broccoli', emoji: '🥦', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 7, storage: 'Crisper Drawer', pieceG: 300, usdPerKg: 4.5 },
  { name: 'Cheese', emoji: '🧀', category: 'Dairy', unit: 'packs', shelfLifeDays: 30, storage: 'Top Shelf', packG: 200, usdPerKg: 12 },
  { name: 'Chicken', emoji: '🍗', category: 'Meat', unit: 'packs', shelfLifeDays: 3, storage: 'Bottom Shelf', packG: 500, usdPerKg: 9, aliases: ['chicken breast', 'chicken thigh'] },
  { name: 'Rice', emoji: '🍚', category: 'Other', unit: 'grams', shelfLifeDays: 180, storage: 'Middle Shelf', usdPerKg: 2.5 },
  { name: 'Bell Pepper', emoji: '🫑', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 10, storage: 'Crisper Drawer', pieceG: 150, usdPerKg: 5, aliases: ['capsicum', 'pepper'] },
  { name: 'Cucumber', emoji: '🥒', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 7, storage: 'Crisper Drawer', pieceG: 300, usdPerKg: 2.5 },
  { name: 'Mushroom', emoji: '🍄', category: 'Vegetables', unit: 'packs', shelfLifeDays: 6, storage: 'Middle Shelf', packG: 250, usdPerKg: 8 },
  { name: 'Bread', emoji: '🍞', category: 'Other', unit: 'pieces', shelfLifeDays: 6, storage: 'Middle Shelf', pieceG: 30, usdPerKg: 4, aliases: ['toast', 'bread slices'] },
  { name: 'Yogurt', emoji: '🥣', category: 'Dairy', unit: 'packs', shelfLifeDays: 14, storage: 'Top Shelf', packG: 400, usdPerKg: 3, aliases: ['yoghurt'] },
  { name: 'Lettuce', emoji: '🥗', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 6, storage: 'Bottom Shelf', pieceG: 300, usdPerKg: 3 },
  { name: 'Spring Onion', emoji: '🌿', category: 'Vegetables', unit: 'pieces', shelfLifeDays: 7, storage: 'Crisper Drawer', pieceG: 30, usdPerKg: 6, aliases: ['green onion', 'scallion'] },
  { name: 'Juice', emoji: '🧃', category: 'Other', unit: 'bottles', shelfLifeDays: 14, storage: 'Door', bottleMl: 1000, usdPerKg: 2, aliases: ['orange juice'] },
  { name: 'Butter', emoji: '🧈', category: 'Dairy', unit: 'packs', shelfLifeDays: 60, storage: 'Top Shelf', packG: 250, usdPerKg: 9 },
  { name: 'Apple', emoji: '🍎', category: 'Fruits', unit: 'pieces', shelfLifeDays: 28, storage: 'Crisper Drawer', pieceG: 180, usdPerKg: 3 },
  { name: 'Lemon', emoji: '🍋', category: 'Fruits', unit: 'pieces', shelfLifeDays: 21, storage: 'Crisper Drawer', pieceG: 100, usdPerKg: 4 },
  { name: 'Strawberry', emoji: '🍓', category: 'Fruits', unit: 'packs', shelfLifeDays: 5, storage: 'Middle Shelf', packG: 250, usdPerKg: 9 },
  { name: 'Ketchup', emoji: '🥫', category: 'Other', unit: 'bottles', shelfLifeDays: 120, storage: 'Door', bottleMl: 500, usdPerKg: 3, aliases: ['sauce', 'tomato sauce'] },
];

/** Lower-case, strip punctuation and naive-singularise so "Tomatoes" == "tomato". */
export function normalizeName(name: string): string {
  let n = name.toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  if (n.endsWith('ies')) n = n.slice(0, -3) + 'y';
  else if (n.endsWith('oes')) n = n.slice(0, -2);
  else if (n.endsWith('s') && !n.endsWith('ss')) n = n.slice(0, -1);
  return n;
}

const INDEX = new Map<string, CatalogItem>();
for (const item of CATALOG) {
  INDEX.set(normalizeName(item.name), item);
  item.aliases?.forEach((a) => INDEX.set(normalizeName(a), item));
}

export function findCatalog(name: string): CatalogItem | undefined {
  return INDEX.get(normalizeName(name));
}
export function canonicalName(name: string): string {
  return findCatalog(name)?.name ?? name.trim();
}
export function sameIngredient(a: string, b: string): boolean {
  return canonicalName(a).toLowerCase() === canonicalName(b).toLowerCase() || normalizeName(a) === normalizeName(b);
}
export function emojiFor(name: string): string {
  return findCatalog(name)?.emoji ?? '🍽️';
}
export function categoryFor(name: string): Category {
  return findCatalog(name)?.category ?? 'Other';
}
/** Estimated expiry — callers must label this as an estimate in the UI. */
export function estimateExpiry(name: string, purchaseDate: string): string {
  return addDays(purchaseDate, findCatalog(name)?.shelfLifeDays ?? 7);
}
export function catalogSuggestions(): string[] {
  return CATALOG.map((c) => c.name);
}
