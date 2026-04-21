import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';
import { shadowTokens } from '../tokens/shadows';

export function Card({
  children,
  className,
  padding = true,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode; padding?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-[1.25rem] border border-slate-200/80 bg-white/95 dark:border-slate-700/80 dark:bg-slate-900/80',
        shadowTokens.card,
        padding && 'p-6 md:p-8',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
