/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Semantic tokens — mirrored from the CSS variables in index.css
        ink: 'var(--ink)',
        surface: 'var(--surface)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        paper: 'var(--paper)',
        muted: 'var(--muted)',
        faint: 'var(--faint)',
        ghost: 'var(--ghost)',
        accent: 'var(--accent)',
        'accent-dim': 'var(--accent-dim)',
      },
      fontFamily: {
        // Geist — the wordmark only. Loaded as a "sona"-only subset.
        logo: ['Geist', 'Helvetica Neue', 'Helvetica', 'sans-serif'],
        // Iosevka Aile — quiet technical sans for titles and track names
        display: ['Iosevka Aile', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Departure Mono — pixel mono for every label, counter, timecode and
        // control legend. Drawn on an 11px grid, so sizes stay at 11px steps.
        mono: ['Departure Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        micro: ['0.6875rem', { lineHeight: '1', letterSpacing: '0.08em' }],
        meta: ['0.6875rem', { lineHeight: '1.3', letterSpacing: '0.02em' }],
      },
      letterSpacing: {
        label: '0.08em',
        wide: '0.06em',
      },
      borderRadius: {
        // Swiss grid: everything is square. `sm` is the only concession.
        none: '0px',
        sm: '2px',
      },
      transitionTimingFunction: {
        swiss: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
