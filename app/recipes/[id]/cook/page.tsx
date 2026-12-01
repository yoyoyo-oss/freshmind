'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { getRecipe } from '@/lib/data/recipes';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { useToast } from '@/components/ui/toast';
import { planCooking } from '@/lib/services/recipe-service';
import { Button } from '@/components/ui/button';
import { ProgressBar, EmptyState } from '@/components/ui/misc';
import { RecipeHero } from '@/components/recipes/recipe-card';
import { canonicalName, emojiFor } from '@/lib/data/catalog';
import { formatQty, round2 } from '@/lib/utils/units';
import type { Deduction } from '@/lib/services/inventory-service';

export default function CookingModePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const store = useFreshMind();
  const toast = useToast();
  const recipe = getRecipe(id);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<null | { deducted: (Deduction & { recipeIngredient: string })[]; shortages: { name: string; need: number; unit: string; have: number }[] }>(null);

  const plan = useMemo(() => (recipe ? planCooking(recipe, store.ingredients) : null), [recipe, store.ingredients]);
  if (!recipe || !plan) return <EmptyState emoji="🔍" title="Recipe not found" action={<Link href="/recipes"><Button>Browse recipes</Button></Link>} />;

  const total = recipe.instructions.length;
  const finished = step >= total;
  const go = (d: number) => { setDir(d); setStep((s) => Math.max(0, Math.min(total, s + d))); };
  const cur = recipe.instructions[Math.min(step, total - 1)];
  const progress = ((Math.min(step, total) + (finished ? 0 : 0)) / total) * 100;

  const markCooked = async () => {
    if (saving || done) return; // no double submits
    setSaving(true);
    const r = await store.cookRecipe(recipe);
    setSaving(false);
    if (r.ok && r.plan) {
      setDone({ deducted: r.plan.deductions, shortages: r.plan.shortages });
      toast.success('Marked as cooked', 'Your fridge stock has been updated.');
    } else toast.error('Could not update your fridge', r.error);
  };

  if (done) {
    return (
      <div className="mx-auto mt-4 max-w-xl rounded-[32px] border border-line bg-white p-8 text-center shadow-lift">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[28px] bg-brand text-white"><Check className="h-10 w-10" strokeWidth={3} /></div>
        <h1 className="text-3xl font-semibold tracking-tight">Enjoy your meal!</h1>
        <p className="mt-2 text-muted">{recipe.name} is logged. Here&apos;s what left your fridge:</p>
        <ul className="mx-auto mt-5 max-w-sm divide-y divide-line rounded-2xl border border-line text-left">
          {done.deducted.map((d, i) => (
            <li key={d.id + i} className="flex items-center gap-3 px-4 py-3 text-sm"><span className="text-xl">{emojiFor(d.name)}</span><span className="flex-1 font-medium">{d.name}</span><span className="tabular text-muted">−{formatQty(d.amount, d.unit)}</span></li>
          ))}
        </ul>
        {done.shortages.length > 0 && <p className="mx-auto mt-3 max-w-sm rounded-xl bg-warn-soft px-3 py-2 text-xs text-[#8a5a14]">You were short on {done.shortages.map((s) => s.name).join(', ')} — only available amounts were deducted.</p>}
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/fridge"><Button size="lg" className="w-full">View My Fridge</Button></Link>
          <Link href="/insights"><Button size="lg" variant="secondary" className="w-full">See Insights</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between">
        <Link href={`/recipes/${recipe.id}`} className="focus-ring flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted hover:text-ink"><X className="h-4 w-4" />Exit cooking</Link>
        <p className="tabular text-sm font-medium text-muted">{finished ? 'All done' : `Step ${step + 1} of ${total}`}</p>
      </div>
      <ProgressBar value={finished ? 100 : progress + 100 / total / 2} className="mb-6" />

      <div className="relative min-h-[460px] overflow-hidden rounded-[32px] border border-line bg-white shadow-soft">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={step} custom={dir} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: 0.22 }} className="flex flex-col">
            {!finished ? (
              <>
                <RecipeHero emoji={cur.emoji} category={recipe.category} className="h-52 sm:h-60" size="text-8xl" />
                <div className="p-6 sm:p-8">
                  <p className="text-sm font-semibold uppercase tracking-wider text-brand">{cur.title}</p>
                  <p className="mt-2 text-2xl font-medium leading-snug tracking-tight sm:text-3xl">{cur.text}</p>
                </div>
              </>
            ) : (
              <div className="p-6 sm:p-10">
                <div className="mb-4 text-6xl">🍽️</div>
                <h1 className="text-3xl font-semibold tracking-tight">Enjoy your meal!</h1>
                <p className="mt-2 text-muted">When you&apos;re done, mark it as cooked and we&apos;ll update your fridge.</p>
                <h2 className="mt-6 text-sm font-semibold">This will be deducted from your fridge</h2>
                <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
                  {plan.deductions.length === 0 && <li className="px-4 py-3 text-sm text-muted">Nothing to deduct — none of these ingredients are in your fridge.</li>}
                  {plan.deductions.map((d, i) => (
                    <li key={d.id + i} className="flex items-center gap-3 px-4 py-3 text-sm">
                      <span className="text-xl">{emojiFor(d.name)}</span>
                      <span className="flex-1"><span className="font-medium">{d.name}</span>{d.daysLeft <= 3 && <span className="ml-2 text-xs text-[#B9751F]">expires {d.daysLeft <= 0 ? 'today' : d.daysLeft === 1 ? 'tomorrow' : `in ${d.daysLeft} days`}</span>}</span>
                      <span className="tabular text-muted">−{formatQty(d.amount, d.unit)} <span className="text-xs">→ {round2(d.remaining)} left</span></span>
                    </li>
                  ))}
                </ul>
                {plan.shortages.length > 0 && (
                  <p className="mt-3 flex items-start gap-2 rounded-2xl bg-warn-soft px-4 py-3 text-sm text-[#8a5a14]"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />Not enough {plan.shortages.map((s) => `${s.name} (have ${round2(s.have)}, need ${round2(s.need)})`).join(', ')}. We&apos;ll deduct only what you have — stock never goes below zero.</p>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <Button variant="secondary" size="lg" onClick={() => go(-1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" />Previous</Button>
        {!finished ? (
          <Button size="lg" onClick={() => go(1)}>{step === total - 1 ? 'Finish' : 'Next step'}<ArrowRight className="h-4 w-4" /></Button>
        ) : (
          <Button size="lg" onClick={markCooked} loading={saving} disabled={plan.deductions.length === 0}><Check className="h-5 w-5" />Mark as Cooked</Button>
        )}
      </div>
      <button onClick={() => router.push('/recipes')} className="sr-only">Back to recipes</button>
    </div>
  );
}
