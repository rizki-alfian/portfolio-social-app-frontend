import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Matches the Figma design system (see design/sapa Figma file).
        brand: {
          DEFAULT: '#1a6fd8',
          dark: '#104ca3',
          light: '#1d70ec',
        },
      },
    },
  },
  plugins: [],
};

export default config;
