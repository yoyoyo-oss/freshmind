import type { Category, Unit } from './ingredient';

export type InventoryAction = 'added' | 'used' | 'deleted' | 'expired' | 'adjusted';

export interface InventoryLog {
  id: string;
  user_id: string;
  ingredient_id: string | null;
  ingredient_name: string;
  category: Category;
  unit: Unit;
  action: InventoryAction;
  quantity_changed: number; // positive number, direction implied by action
  weight_g: number;
  value_usd: number;
  was_expiring: boolean; // used while ≤3 days from expiry
  recipe_id: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  created_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  dietary_preferences: string[];
  allergies: string[];
  favorite_categories: string[];
  cooking_time_preference: 'quick' | 'medium' | 'any';
}

export interface ScanSession {
  id: string;
  user_id: string;
  image_url: string | null;
  status: 'completed' | 'failed' | 'saved';
  recognized_items: { name: string; quantity: number; unit: Unit; confidence: number }[];
  created_at: string;
}

export interface Snapshot {
  profile: UserProfile;
  preferences: UserPreferences;
  ingredients: import('./ingredient').Ingredient[];
  logs: InventoryLog[];
  scans: ScanSession[];
}
