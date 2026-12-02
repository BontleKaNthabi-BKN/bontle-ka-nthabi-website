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
        // "Golden Hour Atelier" brand palette
        bone: '#F6EFE6',
        porcelain: '#FCF9F4',
        sand: '#EADFD2',
        ink: '#1F1813',
        espresso: '#191310',
        cocoa: '#2A211B',
        champagne: '#C8A265',
        gold: '#E0C08A',
        blush: '#EFDDD6',
        rose: '#B5817B',
        taupe: '#8A7668',
        muted: '#6F5F53',
        line: '#E1D3C4',
        'line-dark': '#3B2F27',

        // Legacy aliases kept so existing utility classes keep working
        'primary-green': '#1F1813',
        'primary-green-dark': '#E0C08A',
        'accent-gold': '#C8A265',
        'accent-gold-dark': '#E0C08A',
        'light-beige': '#F6EFE6',
        'light-beige-dark': '#191310',
        'text-dark': '#1F1813',
        'text-light': '#FCF9F4',
        'text-dark-alt': '#EFE6DA',
        'bg-light': '#F6EFE6',
        'bg-dark': '#191310',
        'card-light': '#FCF9F4',
        'card-dark': '#241C17',
        'border-light': '#E1D3C4',
        'border-dark': '#3B2F27',
      },
      fontFamily: {
        display: ['"Bodoni Moda"', 'Georgia', 'serif'],
        sans: ['Jost', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        luxe: '0.28em',
        wide: '0.18em',
      },
      boxShadow: {
        soft: '0 24px 60px -36px rgba(31, 24, 19, 0.35)',
        lift: '0 34px 90px -44px rgba(31, 24, 19, 0.55)',
        gold: '0 18px 42px -26px rgba(200, 162, 101, 0.65)',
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
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        rise: 'rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        fade: 'fade 1.2s ease both',
        line: 'line 1.2s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
