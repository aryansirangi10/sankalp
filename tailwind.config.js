/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sankalp: {
          saffron: '#FF6B35',
          deep: '#1B2A4A',
          kesari: '#FF9933',
          neel: '#0066CC',
          hara: '#00A86B',
          gulabi: '#E91E63',
          sunehra: '#FFD700',
        },
        saffron: {
          300: '#FFA47F',
          400: '#FF8C5A',
          500: '#FF6B35',
          600: '#E8551F',
        },
        raat: {
          bg: '#0A0E1A',
          surface: '#141B2D',
          glass: 'rgba(20, 27, 45, 0.85)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Sora', 'Inter', 'sans-serif'],
        heading: ['Sora', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        hindi: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
