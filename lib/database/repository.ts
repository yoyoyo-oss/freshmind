import type { Ingredient } from '@/types/ingredient';
import type { InventoryLog, ScanSession, Snapshot, UserPreferences, UserProfile } from '@/types/inventory';

export type Op =
  | { type: 'upsertIngredients'; items: Ingredient[] }
  | { type: 'deleteIngredients'; ids: string[] }
  | { type: 'insertLogs'; logs: InventoryLog[] }
  | { type: 'savePreferences'; prefs: UserPreferences }
  | { type: 'saveProfile'; profile: UserProfile }
  | { type: 'insertScan'; scan: ScanSession; imageBlob?: Blob | null };

export interface Repository {
  readonly mode: 'local' | 'supabase';
  load(): Promise<Snapshot>;
  apply(ops: Op[]): Promise<void>;
  /** Replace everything (used by "Reset demo data" / "Clear all data"). */
  replaceAll(snapshot: Snapshot): Promise<void>;
}
