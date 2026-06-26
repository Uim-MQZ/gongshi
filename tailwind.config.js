/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'tokyo-bg': '#1a1b26',
        'tokyo-bg-dark': '#16161e',
        'tokyo-bg-highlight': '#292e42',
        'tokyo-fg': '#c0caf5',
        'tokyo-fg-dark': '#a9b1d6',
        'tokyo-comment': '#565f89',
        'tokyo-cyan': '#7dcfff',
        'tokyo-purple': '#bb9af7',
        'tokyo-green': '#9ece6a',
        'tokyo-orange': '#ff9e64',
        'tokyo-red': '#f7768e',
        'tokyo-yellow': '#e0af68',
        'tokyo-blue': '#7aa2f7',
      },
      fontFamily: {
        'mono': ['JetBrains Mono', 'monospace'],
        'sans': ['Noto Sans SC', 'sans-serif'],
      },
    },
  },
  plugins: [],
}