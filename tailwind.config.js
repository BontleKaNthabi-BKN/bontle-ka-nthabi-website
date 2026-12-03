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
        // "Luminous Emerald" — the original BKN brand palette, re-lit.
        // Forest green + gold on warm beige, with gloss.
        pearl: '#FBF7EE',
        bone: '#FCFAF4',
        porcelain: '#FFFFFF',
        sand: '#F1EADB',
        blush: '#EFE4C9',
        ink: '#15211B',
        espresso: '#0D1713',
        cocoa: '#16241D',
        plum: '#1B3A2B',
        rose: '#D4AF37', // kept as an accent alias for gold on dark surfaces
        champagne: '#96721A', // deep gold that holds contrast on beige
        gold: '#D4AF37',
        fuchsia: '#3E8C68',
        violet: '#1F5C42',
        peach: '#C9A227',
        taupe: '#8A8577',
        muted: '#57645B',
        line: '#E7DFCF',
        'line-dark': '#2C3B32',
        danger: '#B3261E',

        // Legacy aliases kept so existing utility classes keep working
        'primary-green': '#2D4A3B',
        'primary-green-dark': '#5FA07E',
        'accent-gold': '#D4AF37',
        'accent-gold-dark': '#E5C158',
        'light-beige': '#F8F5F0',
        'light-beige-dark': '#0D1713',
        'text-dark': '#15211B',
        'text-light': '#FCFAF4',
        'text-dark-alt': '#E8EFE8',
        'bg-light': '#FBF7EE',
        'bg-dark': '#0D1713',
        'card-light': '#FFFFFF',
        'card-dark': '#16241D',
        'border-light': '#E7DFCF',
        'border-dark': '#2C3B32',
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
        gloss: 'linear-gradient(115deg, #163A2B 0%, #2D6B4F 52%, #D4AF37 100%)',
        'gloss-soft':
          'linear-gradient(115deg, rgba(45,74,59,0.12) 0%, rgba(62,140,104,0.1) 50%, rgba(212,175,55,0.14) 100%)',
        'ink-gloss':
          'radial-gradient(60rem 40rem at 12% -10%, #1F4A36 0%, transparent 55%), radial-gradient(48rem 34rem at 92% 8%, #3A2F12 0%, transparent 50%), linear-gradient(160deg, #12201A 0%, #0D1713 100%)',
      },
      boxShadow: {
        soft: '0 30px 70px -40px rgba(45, 74, 59, 0.42)',
        lift: '0 52px 120px -52px rgba(45, 74, 59, 0.5)',
        gold: '0 22px 50px -22px rgba(150, 114, 26, 0.5)',
        gloss:
          '0 26px 64px -28px rgba(45, 74, 59, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
        glow: '0 0 90px -12px rgba(212, 175, 55, 0.55)',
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
