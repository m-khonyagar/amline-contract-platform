import type { ReactNode } from 'react';
import { cn } from '../utils/cn';
import { ProgressBar } from './ProgressBar';
import { pageGutter } from '../tokens/spacing';

export interface WizardLayoutProps {
  title: string;
  subtitle?: string;
  brandLine?: string;
  logoSlot?: ReactNode;
  progressPercent: number;
  topRight?: ReactNode;
  sidebar: ReactNode;
  summarySlot?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  errorBanner?: ReactNode;
  /** عنوان مرحله، نشانگر خرد، و هر کنترل کمکی در یک ردیف */
  stepHeader?: ReactNode;
}

/**
 * اسکلت ویزارد: هدر ثابت، نوار پیشرفت، سایدبار دسکتاپ، محتوا، فوتر چسبان در کارت.
 */
export function WizardLayout({
  title,
  subtitle,
  brandLine = 'املاین',
  logoSlot,
  progressPercent,
  topRight,
  sidebar,
  summarySlot,
  children,
  footer,
  errorBanner,
  stepHeader,
}: WizardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-primary/30 dark:bg-slate-950 dark:text-slate-200">
      <nav
        className={cn(
          'fixed left-0 right-0 top-0 z-50 flex h-[4.25rem] items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-2xl dark:border-slate-800/80 dark:bg-slate-950/90',
          pageGutter
        )}
        aria-label="نوار ویزارد"
      >
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent dark:via-primary/35" />
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-700 text-white shadow-lg shadow-primary/25 ring-2 ring-white/20 dark:ring-white/10">
            <span className="sr-only">{brandLine}</span>
            {logoSlot ?? (
              <svg className="size-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                <path d="M3 9.5 12 4l9 5.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" />
              </svg>
            )}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-black text-slate-900 dark:text-white md:text-xl">{title}</h1>
            {subtitle && <p className="truncate text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">{subtitle}</p>}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-4 md:gap-6">
          <div className="hidden min-w-0 max-w-md flex-1 flex-col items-stretch md:flex">
            <span className="mb-1 text-[10px] font-black tracking-widest text-slate-400">پیشرفت فرایند</span>
            <ProgressBar value={progressPercent} showLabel />
          </div>
          {topRight}
        </div>
      </nav>

      <div className="flex h-screen overflow-hidden pt-[4.25rem]">
        <aside
          className="hidden w-80 flex-col overflow-y-auto border-l border-slate-200/80 bg-white/95 p-6 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95 lg:flex xl:p-8"
          aria-label="فازهای قرارداد"
        >
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">{sidebar}</div>
            {summarySlot ? <div className="mt-6 shrink-0">{summarySlot}</div> : null}
          </div>
        </aside>

        <main id="page-main" className="flex min-w-0 flex-1 flex-col overflow-y-auto scroll-smooth">
          <div className="flex-1 p-4 md:p-12 lg:p-16">
            <div className="mx-auto max-w-4xl pb-24 md:pb-32">
              <div className="md:hidden mb-6">
                <span className="mb-2 block text-[10px] font-black tracking-widest text-slate-400">پیشرفت</span>
                <ProgressBar value={progressPercent} showLabel />
              </div>
              {stepHeader}
              {errorBanner}
              <div className="card-modern !overflow-hidden !border !border-slate-200/80 !p-0 dark:!border-slate-700/80">
                <div className="p-6 md:p-10 lg:p-12">{children}</div>
                <div className="border-t border-slate-200/80 bg-gradient-to-b from-slate-50/90 to-slate-100/50 dark:border-slate-800 dark:from-slate-900/80 dark:to-slate-950/90">
                  {footer}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
