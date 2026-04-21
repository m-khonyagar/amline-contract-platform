import { cn } from '../utils/cn';

export interface StepperItem {
  id: string;
  label: string;
  done?: boolean;
  current?: boolean;
}

export function Stepper({ steps, className }: { steps: StepperItem[]; className?: string }) {
  return (
    <ol className={cn('flex flex-wrap items-center gap-2', className)} aria-label="مراحل">
      {steps.map((s, i) => (
        <li key={s.id} className="flex items-center gap-2">
          <span
            className={cn(
              'flex h-8 min-w-[2rem] items-center justify-center rounded-lg text-xs font-black transition-colors',
              s.current && 'bg-primary text-white shadow-md shadow-primary/30',
              s.done && !s.current && 'bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-400',
              !s.done && !s.current && 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            )}
          >
            {s.done && !s.current ? '✓' : i + 1}
          </span>
          <span
            className={cn(
              'hidden text-[11px] font-black sm:inline',
              s.current ? 'text-primary' : 'text-slate-500 dark:text-slate-400'
            )}
          >
            {s.label}
          </span>
          {i < steps.length - 1 && <span className="text-slate-300 dark:text-slate-600" aria-hidden>|</span>}
        </li>
      ))}
    </ol>
  );
}
