import type { ReactNode } from 'react';
import { cn } from '../utils/cn';
import { typeTokens } from '../tokens/typography';

export function SummaryPanel({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'mt-auto rounded-3xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-white p-6 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900/80',
        className
      )}
    >
      <h4 className={cn(typeTokens.label, 'mb-3 flex items-center gap-2 text-slate-500 dark:text-slate-400')}>{title}</h4>
      <div className="text-[11px] font-medium leading-relaxed text-slate-600 dark:text-slate-400">{children}</div>
    </div>
  );
}
