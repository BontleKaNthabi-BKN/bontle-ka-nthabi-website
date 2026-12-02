/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,vue,ts}',
    './app.vue',
    './nuxt.config.{js,ts}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // "Luminous" brand palette — pearl canvas, plum ink, glossy light.
        pearl: '#FFF7FC',
        bone: '#FFF4FA',
        porcelain: '#FFFFFF',
        sand: '#F8E7F1',
        blush: '#FFD8E9',
        ink: '#170A1F',
        espresso: '#140819',
        cocoa: '#2A1038',
        plum: '#3A1247',
        rose: '#FF2D7E',
        champagne: '#C2186B',
        gold: '#FFB067',
        fuchsia: '#A83BFF',
        violet: '#7B2BFF',
        peach: '#FF7A45',
        taupe: '#9B7F98',
        muted: '#6A4C68',
        line: '#F2D8E7',
        'line-dark': '#43224F',

        // Legacy aliases kept so existing utility classes keep working
        'primary-green': '#170A1F',
        'primary-green-dark': '#FF2D7E',
        'accent-gold': '#C2186B',
        'accent-gold-dark': '#FF8AC0',
        'light-beige': '#FFF7FC',
        'light-beige-dark': '#140819',
        'text-dark': '#170A1F',
        'text-light': '#FFF4FA',
        'text-dark-alt': '#F8E7F1',
        'bg-light': '#FFF7FC',
        'bg-dark': '#140819',
        'card-light': '#FFFFFF',
        'card-dark': '#2A1038',
        'border-light': '#F2D8E7',
        'border-dark': '#43224F',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        luxe: '0.3em',
        wide: '0.16em',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
        '6xl': '3rem',
      },
      backgroundImage: {
        gloss: 'linear-gradient(115deg, #FF2D7E 0%, #A83BFF 48%, #FF7A45 100%)',
        'gloss-soft':
          'linear-gradient(115deg, rgba(255,45,126,0.14) 0%, rgba(168,59,255,0.12) 50%, rgba(255,122,69,0.10) 100%)',
        'ink-gloss':
          'radial-gradient(60rem 40rem at 12% -10%, #4D1656 0%, transparent 55%), radial-gradient(48rem 34rem at 92% 8%, #5A1450 0%, transparent 50%), linear-gradient(160deg, #1B0A25 0%, #140819 100%)',
      },
      boxShadow: {
        soft: '0 30px 70px -40px rgba(120, 10, 80, 0.42)',
        lift: '0 52px 120px -52px rgba(120, 10, 80, 0.58)',
        gold: '0 22px 50px -22px rgba(194, 24, 107, 0.62)',
        gloss:
          '0 26px 64px -28px rgba(194, 24, 107, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        glow: '0 0 90px -12px rgba(255, 45, 126, 0.62)',
        inner: 'inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 0 0 1px rgba(255, 255, 255, 0.35)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fade: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        line: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(0, -34px, 0) scale(1.07)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(30px, 22px, 0) scale(1.09)' },
        },
        sheen: {
          '0%': { transform: 'translateX(-130%) skewX(-18deg)' },
          '100%': { transform: 'translateX(230%) skewX(-18deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '0.8' },
        },
      },
      animation: {
        marquee: 'marquee 42s linear infinite',
        rise: 'rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        fade: 'fade 1.2s ease both',
        line: 'line 1.2s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 22s ease-in-out infinite',
        drift: 'drift 28s ease-in-out infinite',
        sheen: 'sheen 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
        shimmer: 'shimmer 6s linear infinite',
        'gradient-pan': 'gradient-pan 8s ease infinite',
        'pulse-glow': 'pulse-glow 9s ease-in-out infinite',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
