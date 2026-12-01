'use client';
import { useMemo } from 'react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { daysUntil } from '@/lib/utils/date';
import { getExpiryInfo } from '@/lib/services/expiry-service';
import { PRIORITY_RANK } from '@/lib/services/expiry-service';
import type { Category, Ingredient } from '@/types/ingredient';

export type SortKey = 'expiring' | 'recent' | 'name' | 'priority';
export type CategoryFilter = 'All' | Category;

export function useInventory() {
  return useFreshMind();
}

export function filterAndSort(items: Ingredient[], opts: { query: string; category: CategoryFilter; sort: SortKey }): Ingredient[] {
  const q = opts.query.trim().toLowerCase();
  const filtered = items.filter((i) => (opts.category === 'All' || i.category === opts.category) && (!q || i.name.toLowerCase().includes(q) || i.storage_location.toLowerCase().includes(q)));
  const now = new Date();
  const sorted = [...filtered];
  switch (opts.sort) {
    case 'expiring': sorted.sort((a, b) => daysUntil(a.expiry_date, now) - daysUntil(b.expiry_date, now)); break;
    case 'recent': sorted.sort((a, b) => b.created_at.localeCompare(a.created_at)); break;
    case 'name': sorted.sort((a, b) => a.name.localeCompare(b.name)); break;
    case 'priority':
      sorted.sort((a, b) => {
        const pa = getExpiryInfo(a.expiry_date, now), pb = getExpiryInfo(b.expiry_date, now);
        return PRIORITY_RANK[pa.priority] - PRIORITY_RANK[pb.priority] || pa.days - pb.days;
      });
      break;
  }
  return sorted;
}

/** Re-evaluates when the inventory changes; "now" is read at render time. */
export function useExpiryMap(items: Ingredient[]) {
  return useMemo(() => {
    const now = new Date();
    const map = new Map<string, ReturnType<typeof getExpiryInfo>>();
    items.forEach((i) => map.set(i.id, getExpiryInfo(i.expiry_date, now)));
    return map;
  }, [items]);
}
