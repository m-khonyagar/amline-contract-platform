'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/Icon';

const TABS = [
  { href: '/', label: 'خانه', icon: 'home' as const },
  { href: '/leads', label: 'ثبت نیاز', icon: 'target' as const },
  { href: '/contracts', label: 'قراردادها', icon: 'folder' as const },
  { href: '/profile', label: 'حساب من', icon: 'user' as const },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="safe-area-pb fixed inset-x-0 bottom-0 z-50 md:hidden"
      aria-label="ناوبری اصلی موبایل"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-300/80 to-transparent dark:via-slate-600/60" />
      <div className="border-t border-slate-200/90 bg-white/90 shadow-[0_-8px_32px_rgba(15,23,42,0.08)] backdrop-blur-2xl dark:border-slate-800/90 dark:bg-slate-950/90 dark:shadow-[0_-8px_32px_rgba(0,0,0,0.35)]">
        <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {TABS.map((tab) => {
            const active =
              tab.href === '/'
                ? pathname === '/'
                : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2.5 transition-all duration-200 ${
                  active
                    ? 'text-primary'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {active && (
                  <span className="absolute -top-0.5 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-primary shadow-sm shadow-primary/40" />
                )}
                <span
                  className={`flex size-10 items-center justify-center rounded-xl transition-all duration-200 ${
                    active
                      ? 'bg-primary/12 text-primary ring-1 ring-primary/25 shadow-sm dark:bg-primary/20'
                      : 'bg-slate-100/80 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400'
                  }`}
                >
                  <Icon name={tab.icon} size={21} strokeWidth={active ? 1.85 : 1.6} />
                </span>
                <span className="w-full truncate text-center text-[10px] font-black tracking-tight">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
