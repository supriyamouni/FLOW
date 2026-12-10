/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd',
          400: '#60a5fa', 500: '#3b82f6', 600: '#1d4ed8', 700: '#1e3a8a',
          800: '#1e3a8a', 900: '#0f172a', 950: '#0a0f1e',
        },
        blush: {
          50: '#fdf2f4', 100: '#fce7eb', 200: '#f9d0d9', 300: '#f4a7b9',
          400: '#ed7a97', 500: '#e07a95', 600: '#c8506f', 700: '#a83a57',
        },
        alert: {
          red:    '#dc2626',
          orange: '#ea580c',
          yellow: '#d97706',
        },
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono:    ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        card:       '0 2px 12px rgba(0,0,0,0.06)',
        'card-hover':'0 6px 24px rgba(0,0,0,0.10)',
        'alert-red':  '0 0 0 3px rgba(220,38,38,0.25)',
        'alert-orange':'0 0 0 3px rgba(234,88,12,0.25)',
        'alert-yellow':'0 0 0 3px rgba(217,119,6,0.25)',
      },
      keyframes: {
        'pulse-ring': {
          '0%':   { transform: 'scale(1)',   opacity: '1' },
          '70%':  { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1)',   opacity: '0' },
        },
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%':   { opacity: '0', transform: 'translateX(-16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'bounce-in': {
          '0%':   { transform: 'scale(0.9)', opacity: '0' },
          '60%':  { transform: 'scale(1.03)' },
          '100%': { transform: 'scale(1)',   opacity: '1' },
        },
        'progress': {
          '0%':   { width: '0%' },
          '100%': { width: '100%' },
        },
      },
      animation: {
        'pulse-ring':  'pulse-ring 1.6s ease-out infinite',
        'fade-in':     'fade-in 0.3s ease-out both',
        'slide-in':    'slide-in 0.25s ease-out both',
        'bounce-in':   'bounce-in 0.35s ease-out both',
        'progress':    'progress 2s ease-in-out',
      },
    },
  },
  plugins: [],
}
