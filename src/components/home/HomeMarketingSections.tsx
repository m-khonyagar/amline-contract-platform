'use client';

import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { getStatusBadgeClass, getStatusLabel } from '@/engine/stateMachine';
import {
  homeQuickLinks,
  homePlatformFeatures,
  homeStatusShowcase,
  homeMarketingStats,
} from '@/content/productCopy';

const quickLinkCardClass =
  'group flex flex-col items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/90 p-4 text-center shadow-sm ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ' +
  'dark:border-slate-700/80 dark:bg-slate-900/50 dark:focus-visible:ring-offset-slate-950 ' +
  'motion-safe:transition-all motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-teal-300/80 motion-safe:hover:shadow-md ' +
  'dark:motion-safe:hover:border-teal-600/50';

export function HomeQuickAccess() {
  return (
    <section className="px-4 max-w-5xl mx-auto" aria-labelledby="quick-access-heading">
      <h2 id="quick-access-heading" className="text-center text-lg md:text-xl font-black text-slate-900 dark:text-white mb-8">
        دسترسی سریع
      </h2>
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 list-none p-0 m-0">
        {homeQuickLinks.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={quickLinkCardClass}
              aria-label={`${item.label} — ${item.desc}`}
            >
              <div className="icon-tile mb-1 size-12 sm:size-14 motion-safe:transition-transform motion-safe:group-hover:scale-105">
                <Icon name={item.icon} size={26} strokeWidth={1.7} className="text-primary" aria-hidden />
              </div>
              <span className="text-[11px] font-black leading-tight text-slate-800 dark:text-slate-100 sm:text-xs">
                {item.label}
              </span>
              <span className="text-[10px] font-medium leading-tight text-slate-500 dark:text-slate-400 line-clamp-2">
                {item.desc}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeStatsStrip() {
  return (
    <section className="px-6 max-w-7xl mx-auto" aria-labelledby="home-stats-heading">
      <h2 id="home-stats-heading" className="sr-only">
        آمار و اعتماد
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {homeMarketingStats.map((stat) => (
          <div
            key={stat.label}
            className="glass-card group p-10 text-center motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-1 md:p-12"
          >
            <div className="mb-5 flex justify-center">
              <div className="icon-tile size-[4.5rem] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105">
                <Icon name={stat.icon} size={36} strokeWidth={1.6} className="text-primary" aria-hidden />
              </div>
            </div>
            <div className={`text-5xl font-black mb-3 tracking-tighter ${stat.color}`}>{stat.value}</div>
            <div className="text-slate-400 font-black tracking-[0.2em] text-[10px]">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomePlatformFeaturesBento() {
  return (
    <section className="px-6 max-w-7xl mx-auto" aria-labelledby="platform-features-heading">
      <div className="card-modern group relative overflow-hidden border-slate-800/80 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-12 text-white shadow-elevated-dark ring-1 ring-white/10 md:p-16">
        <div className="absolute right-0 top-0 h-full w-2/3 skew-x-[-25deg] translate-x-1/4 bg-primary/10 motion-safe:transition-transform motion-safe:duration-1000 motion-safe:group-hover:translate-x-1/3" />

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
            <div>
              <p className="text-primary font-black text-[10px] tracking-[0.2em] mb-4">قابلیت‌های اصلی</p>
              <h2 id="platform-features-heading" className="text-5xl font-black tracking-tighter leading-none">
                چرا پلتفرم املاین؟
              </h2>
            </div>
            <p className="text-slate-400 max-w-md text-lg font-medium leading-relaxed">
              ترکیبی از تکنولوژی روز و امنیت حقوقی برای خلق تجربه‌ای متفاوت در دنیای املاک.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-16 list-none p-0 m-0">
            {homePlatformFeatures.map((f) => (
              <li key={f.title} className="group/item flex flex-col gap-5">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/item:scale-105">
                  <Icon name={f.icon} size={28} strokeWidth={1.65} className="text-primary-300" aria-hidden />
                </div>
                <div>
                  <h3 className="text-2xl font-black mb-3 text-primary tracking-tighter">{f.title}</h3>
                  <p className="text-slate-400 leading-relaxed font-medium">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function HomeContractStatusShowcase() {
  return (
    <section className="px-6 max-w-5xl mx-auto" aria-labelledby="status-showcase-heading">
      <div className="rounded-3xl border border-teal-200/80 bg-gradient-to-br from-teal-50/90 to-slate-50/90 p-8 shadow-sm dark:border-teal-900/40 dark:from-teal-950/40 dark:to-slate-950/60 md:p-10">
        <h2 id="status-showcase-heading" className="mb-6 text-center text-lg font-black text-slate-900 dark:text-white md:text-xl">
          نمونهٔ وضعیت‌های چرخهٔ حیات قرارداد
        </h2>
        <p className="mb-6 text-center text-xs font-medium text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          برچسب‌ها با همان کلاس‌های وضعیت استفاده‌شده در فهرست قراردادها نمایش داده می‌شوند.
        </p>
        <ul
          className="flex flex-wrap justify-center gap-2 md:gap-3 list-none p-0 m-0"
          aria-label="نمونه وضعیت‌های قرارداد"
        >
          {homeStatusShowcase.map((status) => (
            <li key={status}>
              <span
                className={`status-badge inline-block px-3 py-1.5 text-[10px] font-black md:text-xs ${getStatusBadgeClass(status)}`}
              >
                {getStatusLabel(status)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
