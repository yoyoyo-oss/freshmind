import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F7F2',
        brand: { DEFAULT: '#315C45', dark: '#264A37', soft: '#EAF1E8', sage: '#A9C5A7' },
        ink: '#202820',
        muted: '#858B82',
        warn: { DEFAULT: '#E5A34B', soft: '#FBF1E0' },
        danger: { DEFAULT: '#D96B5F', soft: '#FBEAE8' },
        line: '#E8EAE3',
      },
      borderRadius: { card: '20px', btn: '12px' },
      boxShadow: {
        soft: '0 1px 2px rgba(32,40,32,0.04), 0 8px 24px -12px rgba(32,40,32,0.08)',
        lift: '0 2px 4px rgba(32,40,32,0.05), 0 16px 32px -14px rgba(32,40,32,0.16)',
      },
      fontFamily: { sans: ['var(--font-geist-sans)', 'Inter', 'system-ui', 'sans-serif'] },
      keyframes: {
        overlayIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        dialogIn: { from: { opacity: '0', transform: 'translate(-50%, -48%) scale(.97)' }, to: { opacity: '1', transform: 'translate(-50%, -50%) scale(1)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        overlayIn: 'overlayIn 200ms ease-out',
        dialogIn: 'dialogIn 220ms cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [],
};
export default config;
