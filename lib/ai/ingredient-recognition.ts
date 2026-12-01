/**
 * Ingredient recognition service layer.
 *
 * `IngredientRecognizer` is the seam for swapping models. Two implementations ship:
 *  - MockRecognizer   (default, no API key needed): deterministic, rule-based — the same photo always
 *                     yields the same result; it picks a demo scenario from the file name / content hash.
 *  - OpenAIRecognizer (used when OPENAI_API_KEY is set): sends the photo to a vision model and
 *                     normalises the JSON answer through the ingredient catalog.
 *
 * Server-side only (imported by app/api/recognize).
 */
import type { Category, Unit } from '@/types/ingredient';
import { CATEGORIES, UNITS } from '@/types/ingredient';
import { categoryFor, findCatalog, canonicalName } from '@/lib/data/catalog';

export interface RecognizedItem {
  name: string;
  category: Category;
  quantity: number;
  unit: Unit;
  confidence: number; // 0..1
}
export interface RecognitionResult {
  ingredients: RecognizedItem[];
  provider: 'mock' | 'openai';
  scenario?: string;
  notes: string[];
}
export interface RecognitionInput {
  bytes: Uint8Array;
  mimeType: string;
  fileName: string;
  size: number;
}
export interface IngredientRecognizer {
  readonly id: 'mock' | 'openai';
  recognize(input: RecognitionInput): Promise<RecognitionResult>;
}

const item = (name: string, quantity: number, unit: Unit, confidence: number): RecognizedItem => ({
  name: canonicalName(name), category: categoryFor(name), quantity, unit, confidence,
});

export const MOCK_SCENARIOS: Record<string, { label: string; items: RecognizedItem[] }> = {
  'weekly-haul': {
    label: 'Weekly groceries (5 new items)',
    items: [item('Onion', 3, 'pieces', 0.95), item('Chicken', 1, 'packs', 0.93), item('Cucumber', 2, 'pieces', 0.91), item('Yogurt', 2, 'packs', 0.88), item('Bread', 8, 'pieces', 0.82)],
  },
  'full-restock': {
    label: 'Full restock (8 items)',
    items: [
      item('Tomato', 4, 'pieces', 0.96), item('Eggs', 6, 'pieces', 0.98), item('Milk', 1, 'bottles', 0.94), item('Carrot', 3, 'pieces', 0.92),
      item('Spinach', 1, 'packs', 0.9), item('Cheese', 1, 'packs', 0.89), item('Broccoli', 2, 'pieces', 0.87), item('Bell Pepper', 2, 'pieces', 0.85),
    ],
  },
  'fruit-drawer': {
    label: 'Fruit & extras (includes an uncertain item)',
    items: [item('Apple', 4, 'pieces', 0.97), item('Lemon', 2, 'pieces', 0.9), item('Strawberry', 1, 'packs', 0.86), item('Butter', 1, 'packs', 0.78), item('Juice', 1, 'bottles', 0.74), item('Lettuce', 1, 'pieces', 0.58)],
  },
};

function fnv1a(bytes: Uint8Array): number {
  let h = 0x811c9dc5;
  const step = Math.max(1, Math.floor(bytes.length / 4096));
  for (let i = 0; i < bytes.length; i += step) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export class MockRecognizer implements IngredientRecognizer {
  readonly id = 'mock' as const;
  async recognize(input: RecognitionInput): Promise<RecognitionResult> {
    const name = input.fileName.toLowerCase();
    let key: string;
    if (name.includes('sample') || name.includes('haul')) key = 'weekly-haul';
    else if (name.includes('restock') || name.includes('full')) key = 'full-restock';
    else if (name.includes('fruit')) key = 'fruit-drawer';
    else {
      const keys = Object.keys(MOCK_SCENARIOS);
      key = keys[(fnv1a(input.bytes) + input.size) % keys.length];
    }
    const sc = MOCK_SCENARIOS[key];
    const notes = ['Demo mode: results come from a deterministic local rule engine, not a real vision model.'];
    if (sc.items.some((i) => i.confidence < 0.75)) notes.push('Some items have low confidence — please double-check them.');
    notes.push('Photos cannot reveal hidden items or exact counts, so please confirm every quantity.');
    return { ingredients: sc.items.map((i) => ({ ...i })), provider: 'mock', scenario: sc.label, notes };
  }
}

export class OpenAIRecognizer implements IngredientRecognizer {
  readonly id = 'openai' as const;
  constructor(private apiKey: string, private model = process.env.OPENAI_VISION_MODEL || 'gpt-4o-mini', private baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1') {}

  async recognize(input: RecognitionInput): Promise<RecognitionResult> {
    const b64 = Buffer.from(input.bytes).toString('base64');
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
      body: JSON.stringify({
        model: this.model,
        response_format: { type: 'json_object' },
        temperature: 0,
        messages: [
          { role: 'system', content: `You identify food items visible in a fridge photo. Reply with JSON: {"ingredients":[{"name":string,"category":one of ${CATEGORIES.join('|')},"quantity":number,"unit":one of ${UNITS.join('|')},"confidence":number 0..1}]}. Only list items you can actually see. Lower the confidence when an item is partially hidden or ambiguous. Use singular English names like "Tomato", "Bell Pepper".` },
          { role: 'user', content: [{ type: 'text', text: 'List the ingredients in this fridge photo.' }, { type: 'image_url', image_url: { url: `data:${input.mimeType};base64,${b64}` } }] },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Vision API error ${res.status}`);
    const data = await res.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? '{}') as { ingredients?: Partial<RecognizedItem>[] };
    const ingredients = (parsed.ingredients ?? [])
      .filter((i) => i.name)
      .map((i) => {
        const cat = findCatalog(String(i.name));
        const unit = (UNITS as readonly string[]).includes(String(i.unit)) ? (i.unit as Unit) : cat?.unit ?? 'pieces';
        const category = (CATEGORIES as readonly string[]).includes(String(i.category)) ? (i.category as Category) : categoryFor(String(i.name));
        const qty = Number(i.quantity);
        return {
          name: canonicalName(String(i.name)), category, unit,
          quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
          confidence: Math.min(1, Math.max(0, Number(i.confidence) || 0.6)),
        } satisfies RecognizedItem;
      });
    return { ingredients, provider: 'openai', notes: ['Photos cannot reveal hidden items or exact counts, so please confirm every quantity.'] };
  }
}

export function getRecognizer(): IngredientRecognizer {
  const key = process.env.OPENAI_API_KEY;
  if (key && process.env.FRESHMIND_AI_MODE !== 'mock') return new OpenAIRecognizer(key);
  return new MockRecognizer();
}
