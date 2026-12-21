/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        industrial: {
          slate: '#0F172A',
          charcoal: '#1E293B',
          amber: '#D97706',
          amberLight: '#F59E0B',
          steel: '#1E3A8A',
          teal: '#0F766E',
          border: '#E2E8F0',
          surface: '#F8FAFC',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
