/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'deep-water': '#0a1628',
        'deep-water-light': '#13253d',
        'dragon-gold': '#d4a84b',
        'dragon-gold-dark': '#b8923f',
        'drum-red': '#c73e3e',
        'wave-cyan': '#1e88a8',
        'breath-green': '#2d9a5c',
        'breath-blue': '#3b82f6',
      },
      fontFamily: {
        'display': ['"Oswald"', 'sans-serif'],
        'mono-num': ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-fast': 'pulse 0.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ripple': 'ripple 1s ease-out infinite',
        'score-pop': 'scorePop 0.3s ease-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        ripple: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
        scorePop: {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(212, 168, 75, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(212, 168, 75, 0.8), 0 0 40px rgba(212, 168, 75, 0.4)' },
        },
      },
    },
  },
  plugins: [],
};
