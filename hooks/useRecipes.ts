'use client';
import { useMemo } from 'react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { recommendRecipes } from '@/lib/ai/recipe-recommendation';

export function useRecipes() {
  const { ingredients, preferences } = useFreshMind();
  return useMemo(() => recommendRecipes(ingredients, preferences, new Date()), [ingredients, preferences]);
}
