import type { Snapshot } from '@/types/inventory';
import { buildDemoSnapshot } from '@/lib/data/demo';
import type { Op, Repository } from './repository';

const KEY = 'freshmind:v1';

function read(): Snapshot | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Snapshot;
    if (!parsed || !Array.isArray(parsed.ingredients) || !parsed.profile || !parsed.preferences) return null;
    parsed.logs ??= [];
    parsed.scans ??= [];
    return parsed;
  } catch {
    return null;
  }
}

/** Demo-mode persistence: a single JSON document in localStorage. */
export class LocalRepository implements Repository {
  readonly mode = 'local' as const;
  private snap: Snapshot | null = null;

  private persist() {
    if (!this.snap) return;
    window.localStorage.setItem(KEY, JSON.stringify(this.snap));
  }

  async load(): Promise<Snapshot> {
    this.snap = read();
    if (!this.snap) {
      this.snap = buildDemoSnapshot();
      this.persist();
    }
    return structuredClone(this.snap);
  }

  async apply(ops: Op[]): Promise<void> {
    if (!this.snap) await this.load();
    const s = structuredClone(this.snap!);
    for (const op of ops) {
      switch (op.type) {
        case 'upsertIngredients':
          for (const it of op.items) {
            const idx = s.ingredients.findIndex((i) => i.id === it.id);
            if (idx >= 0) s.ingredients[idx] = it; else s.ingredients.push(it);
          }
          break;
        case 'deleteIngredients':
          s.ingredients = s.ingredients.filter((i) => !op.ids.includes(i.id));
          break;
        case 'insertLogs':
          s.logs = [...op.logs, ...s.logs].slice(0, 2000);
          break;
        case 'savePreferences':
          s.preferences = op.prefs;
          break;
        case 'saveProfile':
          s.profile = op.profile;
          break;
        case 'insertScan':
          s.scans = [op.scan, ...s.scans].slice(0, 50);
          break;
      }
    }
    // write first; if storage is full/blocked this throws and the caller rolls back
    window.localStorage.setItem(KEY, JSON.stringify(s));
    this.snap = s;
  }

  async replaceAll(snapshot: Snapshot): Promise<void> {
    window.localStorage.setItem(KEY, JSON.stringify(snapshot));
    this.snap = structuredClone(snapshot);
  }
}
