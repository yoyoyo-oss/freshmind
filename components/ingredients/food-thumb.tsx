import { cn } from '@/lib/utils/cn';
import { emojiFor, categoryFor } from '@/lib/data/catalog';
import type { Category } from '@/types/ingredient';

const TINT: Record<Category, string> = {
  Vegetables: 'from-[#EAF1E8] to-[#D6E5D3]',
  Fruits: 'from-[#FBEDE6] to-[#F6D9CC]',
  Dairy: 'from-[#EEF3F8] to-[#DCE7F1]',
  Meat: 'from-[#F9EAE6] to-[#F0D3CC]',
  Eggs: 'from-[#FBF3DF] to-[#F5E4BC]',
  Other: 'from-[#F3F1EA] to-[#E6E3D8]',
};
const SIZES = { xs: 'h-8 w-8 rounded-xl text-base', sm: 'h-11 w-11 rounded-2xl text-xl', md: 'h-14 w-14 rounded-2xl text-2xl', lg: 'h-[72px] w-[72px] rounded-3xl text-4xl', xl: 'h-28 w-28 rounded-[32px] text-6xl' };

/** Illustrated food tile (emoji on a soft category tint) — works offline and never 404s. */
export function FoodThumb({ name, category, size = 'md', className }: { name: string; category?: Category; size?: keyof typeof SIZES; className?: string }) {
  const cat = category ?? categoryFor(name);
  return (
    <div aria-hidden className={cn('flex shrink-0 items-center justify-center bg-gradient-to-br shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]', TINT[cat], SIZES[size], className)}>
      <span className="drop-shadow-sm">{emojiFor(name)}</span>
    </div>
  );
}
