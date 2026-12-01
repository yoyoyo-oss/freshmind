import type { Category, Unit } from './ingredient';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type DietTag = 'vegetarian' | 'vegan' | 'dairy-free' | 'gluten-free';
export type AllergenTag = 'eggs' | 'dairy' | 'gluten' | 'shellfish' | 'nuts';

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: Unit;
  optional?: boolean;
}

export interface RecipeStep {
  title: string;
  text: string;
  emoji: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  emoji: string;
  cooking_time: number; // minutes
  difficulty: Difficulty;
  servings: number;
  ingredients: RecipeIngredient[];
  pantry: string[]; // assumed to be in the cupboard (salt, oil ...)
  instructions: RecipeStep[];
  category: string;
  diet: DietTag[];
  allergens: AllergenTag[];
  highlights: string[]; // qualitative nutrition notes — never invented numbers
  created_at: string;
}

export type StockLineStatus = 'available' | 'short' | 'missing';

export interface StockLine {
  ingredient: RecipeIngredient;
  category: Category;
  have: number; // in the recipe unit
  need: number;
  status: StockLineStatus;
  expiryDays: number | null; // soonest usable batch
}

export interface ScoreBreakdown {
  ingredientMatch: number;
  expiryPriority: number;
  quantityUtilization: number;
  cookingPreference: number;
}

export type RecipeReadiness = 'ready' | 'almost' | 'shopping';

export interface RecommendedRecipe {
  recipe: Recipe;
  score: number;
  breakdown: ScoreBreakdown;
  matchPct: number;
  readiness: RecipeReadiness;
  lines: StockLine[];
  available: StockLine[];
  missing: StockLine[]; // missing or short
  expiringUsed: { name: string; days: number }[];
  reason: string;
}
