export const CATEGORIES = ['Vegetables', 'Fruits', 'Dairy', 'Meat', 'Eggs', 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];

export const UNITS = ['pieces', 'grams', 'kilograms', 'milliliters', 'liters', 'bottles', 'packs'] as const;
export type Unit = (typeof UNITS)[number];

export const STORAGE_LOCATIONS = ['Top Shelf', 'Middle Shelf', 'Bottom Shelf', 'Door', 'Crisper Drawer'] as const;
export type StorageLocation = (typeof STORAGE_LOCATIONS)[number];

export interface Ingredient {
  id: string;
  user_id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: Unit;
  purchase_date: string; // YYYY-MM-DD (local calendar date)
  expiry_date: string; // YYYY-MM-DD (local calendar date)
  expiry_is_estimated: boolean;
  storage_location: StorageLocation;
  image_url: string | null;
  confidence: number | null; // 0..1, only for AI-recognised items
  created_at: string; // ISO timestamp
  updated_at: string;
}

export type IngredientInput = Omit<Ingredient, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

export type ExpiryStatus = 'expired' | 'critical' | 'soon' | 'watch' | 'fresh';
export type AlertPriority = 'highest' | 'high' | 'medium' | 'normal';
export type UsePriority = 'High' | 'Medium' | 'Low';

export interface ExpiryInfo {
  days: number;
  status: ExpiryStatus;
  alert: AlertPriority;
  priority: UsePriority;
  label: string;
  short: string;
}
