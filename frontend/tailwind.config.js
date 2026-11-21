/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'xs': '480px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        // Deep Botanical Forest & Agronomy Green
        agro: {
          50: '#f2f8f4',
          100: '#e1efe6',
          200: '#c4e0ce',
          300: '#98c9ab',
          400: '#62a980',
          500: '#3c8c5f',
          600: '#2c714b',
          700: '#235a3d',
          800: '#1c4731',
          900: '#173b2a',
          950: '#0d2419',
        },
        // Rich Fertile Soil & Loam Neutrals
        earth: {
          50: '#faf8f5',
          100: '#f4efe7',
          200: '#e8dfd2',
          300: '#d7c7b2',
          400: '#c2ab8f',
          500: '#ae9171',
          600: '#9b7b5c',
          700: '#7e6249',
          800: '#67503d',
          900: '#554334',
          950: '#2d221a',
        },
        // Golden Harvest & Ripe Grain (Ochre/Amber)
        harvest: {
          50: '#fdfaf2',
          100: '#faf2de',
          200: '#f4e3b7',
          300: '#eccd86',
          400: '#e3b455',
          500: '#d49b2f',
          600: '#b87c22',
          700: '#935d1d',
          800: '#784a1d',
          900: '#643e1d',
          950: '#39200b',
        },
        // Chemical & Pesticide Regulatory Safety Signals (Terracotta & Rust)
        pesticide: {
          50: '#fef5f2',
          100: '#fde9e3',
          200: '#fbd7cc',
          300: '#f6bcaa',
          400: '#ee957c',
          500: '#e06d4e',
          600: '#c84e2f',
          700: '#a63c22',
          800: '#88331f',
          900: '#722e1e',
          950: '#3f140a',
        },
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(20, 54, 40, 0.05)',
        'card': '0 1px 3px 0 rgba(20, 54, 40, 0.07), 0 1px 2px -1px rgba(20, 54, 40, 0.07)',
        'elevated': '0 4px 6px -1px rgba(20, 54, 40, 0.08), 0 2px 4px -2px rgba(20, 54, 40, 0.06)',
        'float': '0 10px 25px -5px rgba(20, 54, 40, 0.12), 0 8px 10px -6px rgba(20, 54, 40, 0.08)',
      },
      borderRadius: {
        'inherit': 'inherit',
      },
    },
  },
  plugins: [],
}
