/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#081428',
          800: '#0C1A3A',
          700: '#132044',
          600: '#1A2B5E',
          500: '#1E3470',
        },
        brand: {
          blue: '#2461D4',
          'blue-light': '#4B80E8',
        },
        sensor: {
          green: '#22C55E',
          blue: '#3B82F6',
          red: '#EF4444',
          amber: '#F59E0B',
        },
      },
      fontFamily: {
        sans: ['LINESeedSansTH', 'Noto Sans Thai', 'Prompt', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideIn: { from: { opacity: 0, transform: 'translateX(16px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        glowPulse: { '0%,100%': { boxShadow: '0 0 8px rgba(239,68,68,0.3)' }, '50%': { boxShadow: '0 0 28px rgba(239,68,68,0.7)' } },
      },
    },
  },
  plugins: [],
}
