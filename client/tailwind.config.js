/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        primary: '#4F46E5',
        'primary-dark': '#3730A3',
        secondary: '#0EA5E9',
        success: '#16A34A',
        danger: '#DC2626',
        warning: '#D97706',
        'background-light': '#F8FAFC',
        'background-dark': '#0F172A',
        surface: '#FFFFFF',
        'text-primary': '#1E293B',
        'text-secondary': '#64748B',
      },
    },
  },
  plugins: [],
}
