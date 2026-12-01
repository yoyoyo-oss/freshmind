/** Food-waste analytics — every number is computed from real inventory logs. */
import type { Category } from '@/types/ingredient';
import type { InventoryLog } from '@/types/inventory';
import { addDays, diffDays, logDateStr, monthLabel, todayStr, weekStart, formatShort } from '@/lib/utils/date';

export interface InsightsSummary {
  hasData: boolean;
  hasDemo: boolean;
  totalFoodSavedKg: number;
  ingredientsUsed: number;
  expiringUsed: number;
  expiredIngredients: number;
  moneySaved: number;
  wasteReductionPct: number | null;
  weekly: { week: string; label: string; used: number; expiring: number; kg: number }[];
  monthlyWaste: { month: string; kg: number; items: number }[];
  byCategory: { category: Category; kg: number; count: number }[];
  expiringTrend: { week: string; label: string; count: number }[];
  last30SavedKg: number;
  thisWeek: { saved: number; expiringUsed: number };
}

const kg = (g: number) => Math.round(g / 10) / 100;

export function computeInsights(logs: InventoryLog[], now: Date = new Date()): InsightsSummary {
  const today = todayStr(now);
  const used = logs.filter((l) => l.action === 'used');
  const expired = logs.filter((l) => l.action === 'expired');
  const savedLogs = used.filter((l) => l.was_expiring);

  const savedG = savedLogs.reduce((s, l) => s + l.weight_g, 0);
  const expiredG = expired.reduce((s, l) => s + l.weight_g, 0);

  // weekly buckets — last 8 weeks (Mon–Sun, local dates)
  const thisWeekStart = weekStart(today);
  const weekly = Array.from({ length: 8 }, (_, i) => {
    const start = addDays(thisWeekStart, -7 * (7 - i));
    const end = addDays(start, 6);
    const inWeek = used.filter((l) => { const d = logDateStr(l.created_at); return d >= start && d <= end; });
    return {
      week: start, label: formatShort(start), used: inWeek.length,
      expiring: inWeek.filter((l) => l.was_expiring).length,
      kg: kg(inWeek.reduce((s, l) => s + l.weight_g, 0)),
    };
  });

  // monthly waste — last 6 months
  const now0 = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyWaste = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now0.getFullYear(), now0.getMonth() - (5 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const inMonth = expired.filter((l) => logDateStr(l.created_at).startsWith(key));
    return { month: monthLabel(`${key}-01`), kg: kg(inMonth.reduce((s, l) => s + l.weight_g, 0)), items: inMonth.length };
  });

  const catMap = new Map<Category, { g: number; c: number }>();
  for (const l of used) {
    const v = catMap.get(l.category) ?? { g: 0, c: 0 };
    v.g += l.weight_g; v.c += 1; catMap.set(l.category, v);
  }
  const byCategory = [...catMap.entries()].map(([category, v]) => ({ category, kg: kg(v.g), count: v.c })).sort((a, b) => b.kg - a.kg);

  const last30 = savedLogs.filter((l) => diffDays(logDateStr(l.created_at), today) <= 30);
  const weekLogs = used.filter((l) => logDateStr(l.created_at) >= thisWeekStart);

  return {
    hasData: used.length + expired.length > 0,
    hasDemo: logs.some((l) => l.is_demo),
    totalFoodSavedKg: kg(savedG),
    ingredientsUsed: used.length,
    expiringUsed: savedLogs.length,
    expiredIngredients: expired.length,
    moneySaved: Math.round(savedLogs.reduce((s, l) => s + l.value_usd, 0) * 100) / 100,
    wasteReductionPct: savedG + expiredG > 0 ? Math.round((savedG / (savedG + expiredG)) * 100) : null,
    weekly,
    monthlyWaste,
    byCategory,
    expiringTrend: weekly.map((w) => ({ week: w.week, label: w.label, count: w.expiring })),
    last30SavedKg: kg(last30.reduce((s, l) => s + l.weight_g, 0)),
    thisWeek: { saved: weekLogs.length, expiringUsed: weekLogs.filter((l) => l.was_expiring).length },
  };
}

export function achievements(s: InsightsSummary): { title: string; detail: string }[] {
  const out: { title: string; detail: string }[] = [];
  if (s.thisWeek.saved > 0) out.push({ title: `Used ${s.thisWeek.saved} ingredient${s.thisWeek.saved > 1 ? 's' : ''} this week`, detail: 'Every item cooked is one less in the bin.' });
  if (s.thisWeek.expiringUsed > 0) out.push({ title: `Used ${s.thisWeek.expiringUsed} expiring ingredient${s.thisWeek.expiringUsed > 1 ? 's' : ''}`, detail: 'Cooking the soon-to-expire items first is the biggest win.' });
  if (s.wasteReductionPct !== null && s.wasteReductionPct >= 50) out.push({ title: 'Reduced food waste', detail: `${s.wasteReductionPct}% of the food at risk was eaten instead of thrown away.` });
  if (s.last30SavedKg > 0) out.push({ title: `Saved ${s.last30SavedKg} kg in 30 days`, detail: 'That is food that would otherwise have expired.' });
  return out;
}
