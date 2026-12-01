import { CalendarDays, ChefHat, Refrigerator, LayoutDashboard, ScanLine, BarChart3, Settings, type LucideIcon } from 'lucide-react';

export interface NavItem { href: string; label: string; icon: LucideIcon }
export const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/fridge', label: 'My Fridge', icon: Refrigerator },
  { href: '/scan', label: 'Scan Fridge', icon: ScanLine },
  { href: '/recipes', label: 'Recipes', icon: ChefHat },
  { href: '/calendar', label: 'Expiry Calendar', icon: CalendarDays },
  { href: '/insights', label: 'Insights', icon: BarChart3 },
];
export const SETTINGS_NAV: NavItem = { href: '/settings', label: 'Settings', icon: Settings };
