/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        magenta: {
          50:  '#fff0fe',
          100: '#ffe0fd',
          200: '#ffc0fb',
          300: '#ff80f6',
          400: '#ff47ea',
          500: '#ff00ea',
          600: '#d900c7',
          700: '#b300a3',
          800: '#8f0082',
          900: '#6b0061',
        },
        cyan: {
          neon: '#00f5ff',
        },
      },
      fontFamily: {
        sans:    ['Space Grotesk', 'Outfit', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Space Grotesk', 'system-ui', 'sans-serif'],
        mono:    ['Space Grotesk', 'monospace'],
      },
      animation: {
        'scan':           'scan 8s linear infinite',
        'scan-reverse':   'scan-reverse 10s linear infinite',
        'gradient-text':  'gradient-text-shift 4s ease infinite',
        'cyber-pulse':    'cyber-pulse 2s ease-in-out infinite',
        'magenta-pulse':  'magenta-pulse 2s ease-in-out infinite',
        'float':          'float 4s ease-in-out infinite',
        'shimmer':        'shimmer 1.5s linear infinite',
        'mesh-shift':     'mesh-shift 12s ease-in-out infinite alternate',
      },
      backgroundImage: {
        'cyber-gradient':   'linear-gradient(135deg, #00f5ff, #ff00ea)',
        'cyber-gradient-r': 'linear-gradient(135deg, #ff00ea, #7c3aed)',
      },
      boxShadow: {
        'glow-cyan':    '0 0 20px rgba(0,245,255,0.4)',
        'glow-magenta': '0 0 20px rgba(255,0,234,0.4)',
        'glow-violet':  '0 0 20px rgba(124,58,237,0.4)',
      },
    },
  },
  plugins: [],
}
