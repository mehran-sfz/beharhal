// podcast-front/tailwind.config.js
import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        noir: {
          bg: '#100d0b',      // سیاهی عمیق‌تر
          surface: '#1d1714',
          text: '#f1e7dd',
          muted: '#ad9d91',
          tea: '#e6a668',     // رنگ چای
          'tea-glow': '#f1b77d',
        }
      },
      fontFamily: {
        heading: ['Golpayegani', 'Azar', 'sans-serif'],
        body: ['Modam', 'sans-serif'],
        about: ['Azar', 'sans-serif'],
        description: ['Modam', 'sans-serif'],
        blog: ['Modam', 'sans-serif'],
        content: ['Modam', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.5)',
        'glow': '0 0 15px rgba(217, 119, 6, 0.3)',
      },
      // انیمیشن‌های خیلی نرم و نامحسوس
      animation: {
        'fade-in-slow': 'fadeIn 1.5s ease-out forwards',
        'slide-up-smooth': 'slideUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [
    typography,
  ], 
}