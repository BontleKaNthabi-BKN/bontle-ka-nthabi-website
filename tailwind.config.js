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
        // "Luminous" brand palette — pearl, plum ink and glossy light.
        pearl: '#FFF8FC',
        bone: '#FFF6FB',
        porcelain: '#FFFFFF',
        sand: '#F6E6F0',
        blush: '#FFE3EF',
        ink: '#1A0E22',
        espresso: '#160A1F',
        cocoa: '#26122F',
        plum: '#32173E',
        rose: '#FF3D8B',
        champagne: '#C81E72',
        gold: '#FFB86B',
        fuchsia: '#B14DFF',
        peach: '#FF8A5C',
        taupe: '#9A7F97',
        muted: '#6B5169',
        line: '#F0DCE8',
        'line-dark': '#3B2447',

        // Legacy aliases kept so existing utility classes keep working
        'primary-green': '#1A0E22',
        'primary-green-dark': '#FF3D8B',
        'accent-gold': '#C81E72',
        'accent-gold-dark': '#FF8AC0',
        'light-beige': '#FFF8FC',
        'light-beige-dark': '#160A1F',
        'text-dark': '#1A0E22',
        'text-light': '#FFF6FB',
        'text-dark-alt': '#F6E6F0',
        'bg-light': '#FFF8FC',
        'bg-dark': '#160A1F',
        'card-light': '#FFFFFF',
        'card-dark': '#26122F',
        'border-light': '#F0DCE8',
        'border-dark': '#3B2447',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        luxe: '0.26em',
        wide: '0.16em',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        soft: '0 24px 60px -34px rgba(88, 17, 65, 0.35)',
        lift: '0 38px 90px -40px rgba(88, 17, 65, 0.55)',
        gold: '0 18px 42px -22px rgba(200, 30, 114, 0.55)',
        gloss: '0 20px 50px -24px rgba(200, 30, 114, 0.45), inset 0 1px 0 rgba(255,255,255,0.55)',
        glow: '0 0 60px -10px rgba(255, 61, 139, 0.55)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(22px)' },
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
          '50%': { transform: 'translate3d(0, -28px, 0) scale(1.06)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(24px, 18px, 0) scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        rise: 'rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        fade: 'fade 1.2s ease both',
        line: 'line 1.2s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 20s ease-in-out infinite',
        drift: 'drift 26s ease-in-out infinite',
        shimmer: 'shimmer 6s linear infinite',
        'gradient-pan': 'gradient-pan 8s ease infinite',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
