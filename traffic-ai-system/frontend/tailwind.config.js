/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'neon-blue':    '#00f3ff',
        'neon-green':   '#39ff14',
        'dark-bg':      '#050505',
        'panel-bg':     'rgba(18,18,22,0.85)',
        'panel-border': '#1f1f2e',
      },
      boxShadow: {
        'neon-blue':  '0 0 20px rgba(0,243,255,0.4)',
        'neon-green': '0 0 20px rgba(57,255,20,0.4)',
        'neon-red':   '0 0 20px rgba(239,68,68,0.4)',
      },
    },
  },
  plugins: [],
}
