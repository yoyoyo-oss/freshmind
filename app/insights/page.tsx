'use client';
import { useMemo } from 'react';
import Link from 'next/link';
import { Banknote, Ban, Leaf, Percent, Recycle, UtensilsCrossed, Sparkles } from 'lucide-react';
import { useFreshMind } from '@/components/providers/freshmind-provider';
import { computeInsights, achievements } from '@/lib/ai/food-analysis';
import { PageHeader, Card, SectionTitle } from '@/components/ui/card';
import { StatCard } from '@/components/dashboard/stat-card';
import { EmptyState } from '@/components/ui/misc';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CategoryChart, ExpiringTrendChart, MonthlyWasteChart, WeeklyUsageChart } from '@/components/analytics/charts';

export default function InsightsPage() {
  const { logs } = useFreshMind();
  const s = useMemo(() => computeInsights(logs), [logs]);
  const wins = achievements(s);

  if (!s.hasData) {
    return (
      <div><PageHeader title="Insights" subtitle="See how much food you're saving." />
        <EmptyState emoji="🌱" title="No history yet" description="Insights are calculated from your real fridge activity. Mark ingredients as used or cook a recipe and your impact shows up here."
          action={<><Link href="/recipes"><Button>Find a recipe</Button></Link><Link href="/fridge"><Button variant="secondary">Open My Fridge</Button></Link></>} />
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <PageHeader title="Insights" subtitle="Your food-waste impact, calculated from every action in your fridge."
        actions={s.hasDemo ? <Badge tone="warn" className="py-1.5">Includes sample history · clear it in Settings</Badge> : undefined} />

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatCard icon={<Leaf className="h-5 w-5" />} label="Total Food Saved" value={s.totalFoodSavedKg} decimals={1} suffix="kg" caption="Used before expiring" />
        <StatCard icon={<UtensilsCrossed className="h-5 w-5" />} label="Ingredients Used" value={s.ingredientsUsed} caption={`${s.expiringUsed} were expiring`} />
        <StatCard icon={<Ban className="h-5 w-5" />} tone="warn" label="Expired Ingredients" value={s.expiredIngredients} caption="Thrown away" />
        <StatCard icon={<Banknote className="h-5 w-5" />} label="Est. Money Saved" value={s.moneySaved} decimals={2} suffix="$" caption="Rough estimate" />
        <StatCard icon={<Percent className="h-5 w-5" />} label="Waste Reduction" value={s.wasteReductionPct ?? 0} suffix="%" caption={s.wasteReductionPct === null ? 'Not enough data' : 'Saved vs. wasted weight'} />
      </section>

      <Card className="overflow-hidden bg-gradient-to-br from-brand to-[#3d7357] p-6 text-white sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15"><Recycle className="h-6 w-6" /></div>
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold tracking-tight">You&apos;re making a difference!</h2>
            {wins.length === 0 ? <p className="mt-1 text-white/80">Use a few ingredients this week and your wins will appear here.</p> : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {wins.map((w) => <li key={w.title} className="rounded-2xl bg-white/10 px-4 py-3"><p className="flex items-center gap-2 font-medium"><Sparkles className="h-4 w-4" />{w.title}</p><p className="mt-0.5 text-sm text-white/75">{w.detail}</p></li>)}
              </ul>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 sm:p-6"><SectionTitle title="Weekly ingredient use" subtitle="Last 8 weeks" /><WeeklyUsageChart data={s.weekly} /></Card>
        <Card className="p-5 sm:p-6"><SectionTitle title="Monthly food waste" subtitle="Expired food, last 6 months" /><MonthlyWasteChart data={s.monthlyWaste} /></Card>
        <Card className="p-5 sm:p-6"><SectionTitle title="What you eat most" subtitle="By category, weight used" />{s.byCategory.length ? <CategoryChart data={s.byCategory} /> : <p className="text-sm text-muted">No usage recorded yet.</p>}</Card>
        <Card className="p-5 sm:p-6"><SectionTitle title="Expiring ingredients rescued" subtitle="Items used within 3 days of expiry, per week" /><ExpiringTrendChart data={s.expiringTrend} /></Card>
      </div>
      <p className="text-xs text-muted">Weights and money are estimates from typical piece/pack sizes and average grocery prices.</p>
    </div>
  );
}
