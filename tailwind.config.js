/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './packages/amline-ui-core/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        /** رنگ اصلی محصول — emerald (اعتماد حقوقی/مالی) */
        primary: {
          DEFAULT: '#059669',
          dark: '#047857',
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        surface: {
          DEFAULT: '#ffffff',
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
        },
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        modern:
          '0 10px 25px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        elevated:
          '0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 12px 24px -4px rgba(15, 23, 42, 0.08)',
        'elevated-dark':
          '0 4px 6px -1px rgba(0, 0, 0, 0.25), 0 12px 28px -6px rgba(0, 0, 0, 0.45)',
        ring: '0 0 0 1px rgba(148, 163, 184, 0.15)',
        'ring-primary': '0 0 0 1px rgba(37, 99, 235, 0.25), 0 8px 20px -4px rgba(37, 99, 235, 0.2)',
      },
      transitionDuration: {
        250: '250ms',
        350: '350ms',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      fontFamily: {
        sans: [
          'var(--font-vazirmatn)',
          'Tahoma',
          'Segoe UI',
          'sans-serif',
        ],
        fa: ['var(--font-vazirmatn)', 'Tahoma', 'sans-serif'],
        en: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      spacing: {
        base: '4px',
      },
    },
  },
  plugins: [],
};