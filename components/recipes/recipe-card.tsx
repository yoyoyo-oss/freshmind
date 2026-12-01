'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock, ChefHat, ShoppingBasket, Check, Flame } from 'lucide-react';
import type { RecommendedRecipe } from '@/types/recipe';
import { Badge } from '@/components/ui/badge';
import { canonicalName } from '@/lib/data/catalog';
import { formatQty, round2 } from '@/lib/utils/units';
import { cn } from '@/lib/utils/cn';

const HERO: Record<string, string> = {
  'Quick Bites': 'from-[#FBF1DC] to-[#F4DDB0]',
  'Comfort Food': 'from-[#F8E7DF] to-[#EFCDBE]',
  Healthy: 'from-[#EAF1E8] to-[#CFE2CB]',
  Hearty: 'from-[#EEE9DF] to-[#DDD3BF]',
};

export function RecipeHero({ emoji, category, className, size = 'text-7xl' }: { emoji: string; category: string; className?: string; size?: string }) {
  return (
    <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br', HERO[category] ?? HERO.Healthy, className)}>
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/30" />
      <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-white/20" />
      <span className={cn('relative drop-shadow-md', size)} aria-hidden>{emoji}</span>
    </div>
  );
}

export function ReadinessBadge({ rec }: { rec: RecommendedRecipe }) {
  if (rec.readiness === 'ready') return <Badge tone="green"><Check className="h-3 w-3" />Ready to Cook</Badge>;
  if (rec.readiness === 'almost') return <Badge tone="warn"><ShoppingBasket className="h-3 w-3" />Almost there</Badge>;
  return <Badge tone="neutral"><ShoppingBasket className="h-3 w-3" />Needs shopping</Badge>;
}

export function RecipeCard({ rec, compact }: { rec: RecommendedRecipe; compact?: boolean }) {
  const { recipe } = rec;
  const missing = rec.missing;
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }} className="h-full">
      <Link href={`/recipes/${recipe.id}`} className="focus-ring group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-shadow duration-200 hover:shadow-lift">
        <div className="relative">
          <RecipeHero emoji={recipe.emoji} category={recipe.category} className={compact ? 'h-32' : 'h-40'} size="text-6xl" />
          <div className="absolute left-3 top-3"><ReadinessBadge rec={rec} /></div>
          <div className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-brand shadow-soft tabular">{rec.matchPct}% match</div>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-lg font-semibold leading-snug tracking-tight">{recipe.name}</h3>
          <div className="mt-1.5 flex items-center gap-3 text-sm text-muted">
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{recipe.cooking_time} min</span>
            <span className="flex items-center gap-1"><ChefHat className="h-3.5 w-3.5" />{recipe.difficulty}</span>
          </div>
          {rec.expiringUsed.length > 0 && (
            <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-warn-soft px-3 py-2 text-xs text-[#8a5a14]"><Flame className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{rec.reason}</span></p>
          )}
          <div className="mt-3 space-y-2 text-xs">
            <div>
              <p className="mb-1 font-medium text-muted">Available</p>
              <div className="flex flex-wrap gap-1.5">
                {rec.available.length === 0 && <span className="text-muted">Nothing yet</span>}
                {rec.available.slice(0, compact ? 3 : 5).map((l) => (
                  <span key={l.ingredient.name} className="rounded-full bg-brand-soft px-2.5 py-1 text-brand">{formatQty(l.need, l.ingredient.unit)} {canonicalName(l.ingredient.name)}</span>
                ))}
              </div>
            </div>
            {missing.length > 0 && (
              <div>
                <p className="mb-1 font-medium text-muted">{missing.some((m) => m.status === 'short') ? 'Missing / not enough' : 'Missing'}</p>
                <div className="flex flex-wrap gap-1.5">
                  {missing.slice(0, 4).map((l) => (
                    <span key={l.ingredient.name} className={cn('rounded-full px-2.5 py-1', l.ingredient.optional ? 'bg-canvas text-muted' : 'bg-danger-soft text-danger')}>
                      {l.status === 'short' ? `${canonicalName(l.ingredient.name)} (have ${round2(l.have)}, need ${round2(l.need)})` : canonicalName(l.ingredient.name)}{l.ingredient.optional ? ' · optional' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
