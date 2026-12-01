import type { AlertPriority, ExpiryInfo, ExpiryStatus, Ingredient, UsePriority } from '@/types/ingredient';
import { daysUntil } from '@/lib/utils/date';

/**
 * Alert rules (from the product spec):
 *  expired            -> red,    "highest"
 *  within 24 h (0–1d) -> red,    "highest"
 *  2–3 days           -> orange, "high"
 *  4–5 days           -> amber,  "medium"
 *  otherwise          -> green,  "normal"
 */
export function getExpiryInfo(expiryDate: string, now: Date = new Date()): ExpiryInfo {
  const days = daysUntil(expiryDate, now);
  let status: ExpiryStatus;
  let alert: AlertPriority;
  let priority: UsePriority;
  if (days < 0) { status = 'expired'; alert = 'highest'; priority = 'High'; }
  else if (days <= 1) { status = 'critical'; alert = 'highest'; priority = 'High'; }
  else if (days <= 3) { status = 'soon'; alert = 'high'; priority = 'High'; }
  else if (days <= 5) { status = 'watch'; alert = 'medium'; priority = 'Medium'; }
  else { status = 'fresh'; alert = 'normal'; priority = 'Low'; }

  let label: string;
  let short: string;
  if (days < -1) { label = `Expired ${-days} days ago`; short = `${-days}d ago`; }
  else if (days === -1) { label = 'Expired yesterday'; short = 'Expired'; }
  else if (days === 0) { label = 'Expires today'; short = 'Today'; }
  else if (days === 1) { label = 'Expires tomorrow'; short = 'Tomorrow'; }
  else if (days > 60) { const m = Math.round(days / 30); label = `Expires in ${m} months`; short = `${m} mo`; }
  else { label = `Expires in ${days} days`; short = `${days} days`; }
  return { days, status, alert, priority, label, short };
}

export interface ExpiryAlert {
  ingredient: Ingredient;
  info: ExpiryInfo;
}

const ALERT_RANK: Record<AlertPriority, number> = { highest: 0, high: 1, medium: 2, normal: 3 };

/** Everything that needs attention, most urgent first. All derived from live inventory records. */
export function buildAlerts(items: Ingredient[], now: Date = new Date(), maxAlert: AlertPriority = 'medium'): ExpiryAlert[] {
  return items
    .map((ingredient) => ({ ingredient, info: getExpiryInfo(ingredient.expiry_date, now) }))
    .filter((a) => ALERT_RANK[a.info.alert] <= ALERT_RANK[maxAlert])
    .sort((a, b) => a.info.days - b.info.days || a.ingredient.name.localeCompare(b.ingredient.name));
}

/** Items expiring within N days (expired items included) — the "Use These First" list. */
export function expiringWithin(items: Ingredient[], days: number, now: Date = new Date()): ExpiryAlert[] {
  return items
    .map((ingredient) => ({ ingredient, info: getExpiryInfo(ingredient.expiry_date, now) }))
    .filter((a) => a.info.days <= days)
    .sort((a, b) => a.info.days - b.info.days);
}

export function isExpired(item: Ingredient, now: Date = new Date()): boolean {
  return daysUntil(item.expiry_date, now) < 0;
}

export function groupByExpiryDate(items: Ingredient[]): Map<string, Ingredient[]> {
  const map = new Map<string, Ingredient[]>();
  for (const it of items) {
    const arr = map.get(it.expiry_date) ?? [];
    arr.push(it);
    map.set(it.expiry_date, arr);
  }
  return map;
}

export const STATUS_STYLES: Record<ExpiryStatus, { text: string; bg: string; dot: string; ring: string; name: string }> = {
  expired: { text: 'text-danger', bg: 'bg-danger-soft', dot: 'bg-danger', ring: 'ring-danger/40', name: 'Expired' },
  critical: { text: 'text-danger', bg: 'bg-danger-soft', dot: 'bg-danger', ring: 'ring-danger/40', name: 'Use now' },
  soon: { text: 'text-[#B9751F]', bg: 'bg-warn-soft', dot: 'bg-warn', ring: 'ring-warn/50', name: 'Use soon' },
  watch: { text: 'text-[#8A7A2E]', bg: 'bg-[#F6F3DE]', dot: 'bg-[#CBB84B]', ring: 'ring-[#CBB84B]/50', name: 'Watch' },
  fresh: { text: 'text-brand', bg: 'bg-brand-soft', dot: 'bg-brand-sage', ring: 'ring-brand-sage/60', name: 'Fresh' },
};

export const PRIORITY_RANK: Record<UsePriority, number> = { High: 0, Medium: 1, Low: 2 };
