import { cn } from '../utils/cn';

/** نوار پیشرفت — عرض پویا فقط از طریق همین کامپوننت (مجاز برای مقادیر داینامیک) */
export function ProgressBar({
  value,
  className,
  showLabel,
}: {
  value: number;
  className?: string;
  showLabel?: boolean;
}) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className={cn('flex w-full items-center gap-3', className)}>
      <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
        <div
          className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-500 transition-all duration-700 ease-out"
          style={{ width: `${v}%` }}
        />
      </div>
      {showLabel && (
        <span className="min-w-[2.75rem] text-sm font-black tabular-nums text-primary">{v}%</span>
      )}
    </div>
  );
}
