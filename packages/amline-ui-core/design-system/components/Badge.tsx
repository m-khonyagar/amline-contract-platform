import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';

const tones = {
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
  primary: 'bg-primary/12 text-primary ring-1 ring-primary/20 dark:bg-primary/20',
  success: 'bg-emerald-500/12 text-emerald-800 ring-1 ring-emerald-500/25 dark:text-emerald-300',
  warning: 'bg-amber-500/12 text-amber-900 ring-1 ring-amber-500/25 dark:text-amber-200',
  error: 'bg-red-500/12 text-red-800 ring-1 ring-red-500/25 dark:text-red-300',
  info: 'bg-sky-500/12 text-sky-900 ring-1 ring-sky-500/25 dark:text-sky-200',
} as const;

export type BadgeTone = keyof typeof tones;

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-[10px] font-black tracking-wide',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
