# FreshMind — Your fridge, smarter. Your food, never wasted.

AI smart-fridge web app (MVP): scan a fridge photo → confirm ingredients → digital fridge → recipe recommendations → cook → stock auto-deducted → waste analytics.

## Quick start
```bash
npm install
npm run dev        # http://localhost:3000
```
Works out of the box with **no keys**: data is saved in your browser (localStorage) and recognition uses a deterministic **Mock AI**.
Other commands: `npm run build && npm start`, `npm run typecheck`, `npm test` (15 business-logic tests).

## Try the demo
1. **Overview** opens with 10 demo ingredients (milk, tomatoes, spinach close to expiry).
2. **Scan Fridge → "Try the sample fridge"** (or upload any JPG/PNG/WEBP) → Analyze → edit → "Add N Ingredients".
   Mock AI is deterministic: file name containing `sample` → 5 new items, `restock` → the 8-item set, `fruit` → a set with a low-confidence item; otherwise chosen by the file's content hash.
3. **My Fridge** → click Tomato → *Tomato Egg Stir Fry* → Start Cooking → Mark as Cooked → stock deducts, Insights update.
4. **Expiry Calendar** → click a day → item → recommended recipes.
Settings → *Reset Demo Data* / *Clear all data*.

## Environment variables (`.env.local`, see `.env.example`)
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Enable Supabase persistence (otherwise localStorage) |
| `OPENAI_API_KEY` | Real vision model for recognition + LLM phrasing of recommendation reasons (server-side only) |
| `OPENAI_VISION_MODEL`, `OPENAI_TEXT_MODEL`, `OPENAI_BASE_URL` | Optional overrides (any OpenAI-compatible endpoint) |
| `FRESHMIND_AI_MODE=mock` | Force Mock AI even if a key exists |

### Supabase setup
1. Create a project; run `supabase/schema.sql` in the SQL editor (tables, Row Level Security, private `scan-images` bucket).
2. Authentication → Providers → enable **Anonymous sign-ins** (each browser gets its own `auth.uid()`; RLS isolates rows by `user_id`).
3. Put URL + anon key in `.env.local`. No service-role key is needed or used in the browser.
If Supabase is unreachable the app falls back to local mode. *(The Supabase adapter needs a live project to exercise; local mode is what was tested end-to-end.)*

## Architecture
```
app/            pages (dashboard, fridge, scan, recipes[/id[/cook]], calendar, insights, settings) + api/recognize, api/recipe-reason
components/     layout, dashboard, fridge (visual/grid/list), ingredients (form, detail panel), scanner, recipes, calendar, analytics, ui
lib/ai/         ingredient-recognition (Mock/OpenAI behind one interface), recipe-recommendation, food-analysis
lib/services/   inventory-service (validation, FEFO consumption, logs), expiry-service (alert rules), recipe-service (scoring, cook plan)
lib/database/   Repository interface + LocalRepository + SupabaseRepository
types/          ingredient.ts recipe.ts inventory.ts
```
**Recipe score** = Ingredient Match×0.40 + Expiry Priority×0.30 + Quantity Utilization×0.15 + Cooking Preference×0.15 (each 0–100). Expired stock never counts; short quantities are flagged ("have 1, need 5"); allergies/diets filter recipes; cooking deducts first-expiring batches first and can never go negative.
**Dates** are local calendar dates ("YYYY-MM-DD"), so "expires tomorrow" is correct in any timezone/DST.

## Honest notes
- Food images are illustrated emoji tiles (works offline, never broken). Recipes accept an `image_url` if you want real photography.
- Expiry dates from scanning/adding are shown as **Estimated** until you edit them. Nutrition is shown as qualitative highlights, not invented numbers.
- Insights include clearly labelled **sample history** until you clear it in Settings.
