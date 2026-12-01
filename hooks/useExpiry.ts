'use client';
import { useMemo } from 'react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { buildAlerts, expiringWithin } from '@/lib/services/expiry-service';

export function useExpiry() {
  const { ingredients } = useFreshMind();
  return useMemo(() => {
    const now = new Date();
    return {
      alerts: buildAlerts(ingredients, now),
      attention: expiringWithin(ingredients, 3, now),
      expired: expiringWithin(ingredients, -1, now),
    };
  }, [ingredients]);
}
