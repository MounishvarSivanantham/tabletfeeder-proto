/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        panel: {
          900: '#dce3e9',
          800: '#e8edf2',
          700: '#d5dde4',
          600: '#c4ced7',
        },
        accent: {
          green: '#22c55e',
          blue: '#3b82f6',
          yellow: '#eab308',
          red: '#ef4444',
          cyan: '#06b6d4',
        },
        slate: {
          100: '#263442',
          200: '#344554',
          300: '#455766',
          400: '#5f7180',
          500: '#71818f',
          600: '#84929d',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-fast': 'pulse 0.5s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
