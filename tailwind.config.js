/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: '#101114',
          secondary: '#181A20',
          card: '#20232A',
          elevated: '#262A33',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-strong': 'rgba(255, 255, 255, 0.14)',
          amber: '#FFB547',
          'amber-dark': '#E58A35',
          text: '#F5F5F5',
          muted: '#A0A4AD',
          success: '#34D399',
          danger: '#F87171',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'amber-glow': '0 0 24px rgba(255, 181, 71, 0.18)',
        'amber-glow-sm': '0 0 12px rgba(255, 181, 71, 0.15)',
        'studio-card': '0 8px 24px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
};
