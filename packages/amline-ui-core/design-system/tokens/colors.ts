/**
 * توکن‌های معنایی رنگ — فقط از این نام‌ها در کامپوننت‌ها استفاده شود.
 * مقادیر نهایی در tailwind.config.js هم‌تراز شده‌اند.
 */
export const colorTokens = {
  primary: 'text-primary',
  primaryBg: 'bg-primary',
  primaryHover: 'hover:bg-primary-700',
  primarySoft: 'bg-primary/10',
  primaryBorder: 'border-primary/25',
  primaryRing: 'ring-primary/20',

  background: 'bg-slate-50 dark:bg-slate-950',
  surface: 'bg-white dark:bg-slate-900',
  surfaceMuted: 'bg-slate-100/80 dark:bg-slate-800/80',

  border: 'border-slate-200/90 dark:border-slate-700/80',
  borderStrong: 'border-slate-300 dark:border-slate-600',

  textPrimary: 'text-slate-900 dark:text-slate-100',
  textSecondary: 'text-slate-500 dark:text-slate-400',
  textMuted: 'text-slate-400 dark:text-slate-500',

  success: 'text-emerald-600 dark:text-emerald-400',
  successBg: 'bg-emerald-50 dark:bg-emerald-950/40',
  successBorder: 'border-emerald-200/80 dark:border-emerald-800/50',

  warning: 'text-amber-700 dark:text-amber-300',
  warningBg: 'bg-amber-50 dark:bg-amber-950/40',
  warningBorder: 'border-amber-200/80 dark:border-amber-800/50',

  error: 'text-red-600 dark:text-red-400',
  errorBg: 'bg-red-50 dark:bg-red-950/30',
  errorBorder: 'border-red-100 dark:border-red-900/40',

  info: 'text-sky-700 dark:text-sky-300',
  infoBg: 'bg-sky-50 dark:bg-sky-950/40',
  infoBorder: 'border-sky-200/80 dark:border-sky-800/50',
} as const;

export type ColorTokenKey = keyof typeof colorTokens;
