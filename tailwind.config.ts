import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface-pure)',
        'grad-lavender': 'var(--grad-lavender)',
        'grad-teal': 'var(--grad-teal)',
        'grad-cyan': 'var(--grad-cyan)',
        'grad-amber': 'var(--grad-amber)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
        'accent-primary': 'var(--accent-primary)',
        'accent-safe': 'var(--accent-safe)',
        'accent-warn': 'var(--accent-warn)',
        'accent-flag': 'var(--accent-flag)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        glass: 'var(--shadow-glass)',
      },
    },
  },
  plugins: [],
};

export default config;
