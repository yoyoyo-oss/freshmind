/**
 * All expiry logic works on *local calendar dates* ("YYYY-MM-DD"), never on UTC timestamps.
 * "Today" is the user's local day, so a milk carton that expires on the 5th is "expires tomorrow"
 * on the 4th regardless of the time of day or the user's timezone offset.
 */
const pad = (n: number) => String(n).padStart(2, '0');

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function todayStr(now: Date = new Date()): string {
  return toDateStr(now);
}
export function parseDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
export function isValidDateStr(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return toDateStr(parseDateStr(s)) === s;
}
export function addDays(s: string, n: number): string {
  const d = parseDateStr(s);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}
/** whole calendar days from a to b (b - a) */
export function diffDays(a: string, b: string): number {
  return Math.round((parseDateStr(b).getTime() - parseDateStr(a).getTime()) / 86_400_000);
}
export function daysUntil(expiry: string, now: Date = new Date()): number {
  return diffDays(todayStr(now), expiry);
}
export function daysAgoStr(n: number, now: Date = new Date()): string {
  return addDays(todayStr(now), -n);
}
export function isoDaysAgo(n: number, now: Date = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
}
/** Monday of the week containing the given local date */
export function weekStart(s: string): string {
  const d = parseDateStr(s);
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow);
  return toDateStr(d);
}
export function logDateStr(iso: string): string {
  return toDateStr(new Date(iso));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatShort(s: string): string {
  const d = parseDateStr(s);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}
export function formatLong(s: string): string {
  const d = parseDateStr(s);
  return `${DAYS_LONG[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}
export function formatMonthYear(year: number, month: number): string {
  return `${MONTHS_LONG[month]} ${year}`;
}
export function formatToday(now: Date = new Date()): string {
  return `${DAYS_LONG[now.getDay()]}, ${MONTHS_LONG[now.getMonth()]} ${now.getDate()}`;
}
export function monthLabel(s: string): string {
  return MONTHS[parseDateStr(s).getMonth()];
}
export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
