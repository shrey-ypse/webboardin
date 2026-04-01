/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'arcade-bg': '#080810',
        'arcade-surface': '#12121f',
        'arcade-border': '#1e1e35',
        'arcade-red': '#ff2d55',
        'arcade-cyan': '#00f0ff',
        'arcade-yellow': '#ffcc00',
        'arcade-green': '#00ff88',
        'arcade-purple': '#9b5de5',
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
