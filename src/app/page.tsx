'use client';

import Link from 'next/link';
import Header from '@/components/Header';
import HeroCarousel from '@/components/HeroCarousel';
import { legacyBrand, legacyValueProps } from '@/content/legacySnapshot';
import {
  publicBlogUrl,
  commissionCalculatorPath,
  inquiryExternalLinks,
  contractGuideSteps,
  contractBenefits,
  trustHighlights,
  guideFooterLinks,
} from '@/content/productCopy';
import Icon from '@/components/ui/Icon';
import {
  HomeQuickAccess,
  HomeStatsStrip,
  HomePlatformFeaturesBento,
  HomeContractStatusShowcase,
} from '@/components/home/HomeMarketingSections';

export default function Home() {
  const contractTypes = [
    { type: 'RENT', label: 'اجاره مسکونی', icon: 'home', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300' },
    { type: 'SALE', label: 'خرید و فروش', icon: 'money', color: 'bg-teal-50 text-teal-600 dark:bg-teal-900/20 dark:text-teal-300' },
    { type: 'PARTNERSHIP_CONSTRUCTION', label: 'مشارکت در ساخت', icon: 'building', color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-300' },
  ];

  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow container mx-auto px-4 sm:px-6 py-8 md:py-12">
        <div className="animate-fade-in space-y-16 md:space-y-24 lg:space-y-32 pb-16 md:pb-32">
          {/* Hero Section */}
          <section className="relative pt-12 md:pt-24 pb-16 md:pb-32 overflow-hidden bg-gradient-to-b from-teal-50/50 via-transparent to-transparent dark:from-teal-950/25 dark:via-transparent">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-40">
              <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse-soft" />
              <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[150px]" />
            </div>

            <div className="text-center max-w-5xl mx-auto px-6">
              <div className="mb-10 md:mb-14 animate-fade-up">
                <HeroCarousel />
              </div>
              <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white dark:bg-slate-900 shadow-glass border border-slate-100 dark:border-slate-800 text-primary text-xs font-black mb-10 animate-fade-up tracking-[0.2em]">
                <span className="relative flex h-2 w-2">
                  <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                {legacyBrand.slogan}
              </div>

              <h1 className="animate-fade-up stagger-1">
                <span className="block text-sm md:text-base font-black text-teal-700/95 dark:text-teal-400/95 mb-4 tracking-tight">
                  پلتفرم نهایی قرارداد املاک ایران · نسخه ۱.۰
                </span>
                <span className="block text-4xl sm:text-6xl md:text-8xl font-black text-slate-900 dark:text-white mb-6 md:mb-8 leading-[1.1] tracking-tighter">
                  معاملات خود را <br />
                  <span className="gradient-text">هوشمند</span> مدیریت کنید
                </span>
              </h1>

              <p className="text-xs md:text-sm font-bold text-slate-500 dark:text-slate-400 mb-8 max-w-2xl mx-auto animate-fade-up stagger-1">
                ۲۰ موتور خدمات · ۲۷ وضعیت · ۱۷ مرحلهٔ ویزارد
              </p>
              
              <p className="text-xl text-slate-500 dark:text-slate-400 max-w-3xl mx-auto mb-16 leading-relaxed animate-fade-up stagger-2 font-medium">
                در املاین قراردادهای خرید، فروش، رهن و اجاره را سریع و آنلاین مدیریت کنید. <br className="hidden md:block" />
                از ثبت قرارداد تا امضا و رهگیری، همه مراحل در یک پلتفرم یکپارچه انجام می‌شود.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center animate-fade-up stagger-3">
                <Link href="/contracts/new" className="btn-primary !px-12 !py-5 text-xl group inline-flex items-center gap-2">
                  ایجاد قرارداد هوشمند
                  <Icon name="chevronLeft" size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
                </Link>
                <Link href={commissionCalculatorPath} className="btn-secondary !px-12 !py-5 text-xl">
                  محاسبه کمیسیون
                </Link>
              </div>
            </div>
          </section>

          <HomeQuickAccess />

          {/* استعلام‌های پرکاربرد — هم‌راستا با app.amline.ir */}
          <section className="px-4 max-w-3xl mx-auto" aria-labelledby="inquiry-heading">
            <h2 id="inquiry-heading" className="sr-only">
              استعلام‌های سریع
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {inquiryExternalLinks.map((item) => {
                const inquiryIcon =
                  item.id === 'contract'
                    ? 'search'
                    : item.id === 'cheque'
                      ? 'ticket'
                      : item.id === 'property'
                        ? 'pin'
                        : 'doc';
                const inner = (
                  <>
                    <div className="icon-tile mb-2 size-14 sm:size-16">
                      <Icon name={inquiryIcon} size={26} strokeWidth={1.7} className="text-primary" />
                    </div>
                    <p className="text-center text-[11px] font-black leading-tight text-slate-700 dark:text-slate-200 sm:text-xs">
                      {item.label}
                    </p>
                  </>
                );
                const cardClass =
                  'group flex flex-col items-center gap-1 rounded-2xl p-2 transition-all duration-200 hover:bg-white/90 hover:shadow-md dark:hover:bg-slate-800/60';
                return item.href.startsWith('http') ? (
                  <a
                    key={item.id}
                    href={item.href}
                    rel={item.rel}
                    target="_blank"
                    className={cardClass}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link key={item.id} href={item.href} className={cardClass}>
                    {inner}
                  </Link>
                );
              })}
            </div>
          </section>

          {/* راهنمای گام‌به‌گام */}
          <section className="px-4 max-w-3xl mx-auto">
            <h2 className="mb-6 text-center text-lg md:text-xl font-black text-slate-900 dark:text-white">
              چطوری با املاین قرارداد بنویسیم؟
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {contractGuideSteps.map((step, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-4 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700/80 dark:bg-slate-900/50"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-base font-black text-primary ring-1 ring-primary/20 dark:from-primary/25 dark:to-primary/10">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="mb-1 text-sm font-black text-slate-900 dark:text-white">{step.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 font-medium">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* مزایا */}
          <section className="px-4 max-w-lg mx-auto">
            <h2 className="mb-6 text-center text-lg md:text-xl font-black text-slate-900 dark:text-white">
              مزایای بستن قرارداد در املاین
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {contractBenefits.map((b, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/90 px-6 py-5 text-center shadow-sm dark:border-slate-700 dark:from-slate-900/80 dark:to-slate-900/40"
                >
                  <h3 className="mb-2 font-black text-neutral-700 dark:text-slate-100 text-sm">{b.title}</h3>
                  <p className="text-xs text-neutral-600 dark:text-slate-400 leading-relaxed">{b.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* اعتماد */}
          <section className="px-4 max-w-3xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {trustHighlights.map((t, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/90 bg-white/80 px-3 py-3 text-[11px] font-bold text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300"
                >
                  {t.label}
                </div>
              ))}
            </div>
          </section>

          <HomeStatsStrip />

          {/* Contract Types Grid */}
          <section className="px-6 max-w-7xl mx-auto">
            <div className="text-center mb-20">
              <span className="text-primary font-black text-[10px] tracking-[0.2em] mb-4 block">کتابخانه قالب‌ها</span>
              <h2 className="text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tighter">قالب‌های استاندارد حقوقی</h2>
              <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-medium">پوشش کامل تمامی نیازهای معاملاتی شما با فرآیندهای اختصاصی برای هر نوع ملک</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {contractTypes.map((c, i) => (
                <Link href={`/contracts/new?type=${c.type}`} key={i} className="group">
                  <div className="glass-card glass-card-hover relative h-full overflow-hidden p-10 md:p-12">
                    <div
                      className={`mb-8 flex h-20 w-20 items-center justify-center rounded-[1.75rem] shadow-lg ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105 dark:ring-white/10 ${c.color}`}
                    >
                      <Icon name={c.icon as any} size={32} strokeWidth={1.65} />
                    </div>
                    <h3 className="text-3xl font-black text-slate-800 dark:text-white mb-4 tracking-tighter">{c.label}</h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-10 leading-relaxed font-medium">تنظیم هوشمند مفاد قرارداد بر اساس آخرین استانداردهای حقوقی و صنفی.</p>
                    <div className="text-primary font-black flex items-center gap-3 group-hover:gap-5 transition-all tracking-widest text-xs">
                      ایجاد قرارداد
                      <Icon name="chevronLeft" size={20} className="shrink-0" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <HomePlatformFeaturesBento />

          <HomeContractStatusShowcase />

          {/* AI CTA Section */}
          <section className="px-6 text-center">
            <div className="glass-card p-20 max-w-6xl mx-auto border-primary/20 relative overflow-hidden group bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
              <div className="absolute -top-20 -right-20 opacity-[0.03] rotate-12 group-hover:rotate-45 transition-transform duration-[2000ms]">
                <Icon name="chart" size={180} />
              </div>
              <div className="absolute -bottom-20 -left-20 opacity-[0.03] -rotate-12 group-hover:-rotate-45 transition-transform duration-[2000ms]">
                <Icon name="shield" size={180} />
              </div>
              
              <div className="relative z-10">
                <span className="text-primary font-black text-[10px] tracking-[0.2em] mb-6 block">هوشمندی پیشرفته</span>
                <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-8 tracking-tighter">مجهز به دستیار هوشمند حقوقی</h2>
                <p className="text-xl text-slate-500 dark:text-slate-400 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
                  تحلیل خودکار بندهای حقوقی، شناسایی ریسک‌های معاملاتی و ارائه پیشنهادات هوشمند بر اساس دیتابیس عظیم آراء قضایی و قوانین جاری کشور.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/contracts/new" className="btn-primary !px-12 !py-5 text-lg">
                    شروع با دستیار هوشمند
                  </Link>
                  <Link href="/support" className="btn-secondary !px-12 !py-5 text-lg">
                    مشاوره حقوقی
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section className="px-6 max-w-6xl mx-auto">
            <div className="glass-card p-10">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6">جزئیات خدمات نسخه کامل املاین</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {legacyValueProps.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/25">
                      <Icon name="check" size={14} strokeWidth={2.25} className="text-primary" />
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>
      <footer className="border-t border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-10 text-sm">
            <div>
              <p className="font-black text-slate-900 dark:text-white mb-3">املاین</p>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{legacyBrand.slogan}</p>
            </div>
            <div>
              <p className="font-black text-slate-900 dark:text-white mb-3">دسترسی سریع</p>
              <ul className="space-y-2 font-bold text-slate-500 dark:text-slate-400">
                <li><Link href="/contracts/new" className="hover:text-primary transition-colors">قرارداد جدید</Link></li>
                <li><Link href="/contracts" className="hover:text-primary transition-colors">قراردادهای من</Link></li>
                <li>
                  <Link href={commissionCalculatorPath} className="hover:text-primary transition-colors">
                    محاسبه کمیسیون
                  </Link>
                </li>
                <li><Link href="/contracts/inquiry" className="hover:text-primary transition-colors">استعلام قرارداد</Link></li>
                <li>
                  <a href={publicBlogUrl} className="hover:text-primary transition-colors" target="_blank" rel="noopener noreferrer">
                    بلاگ املاین
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-black text-slate-900 dark:text-white mb-3">راهنما</p>
              <ul className="space-y-2 font-bold text-slate-500 dark:text-slate-400">
                {guideFooterLinks.map((g) => (
                  <li key={g.href}>
                    <Link href={g.href} className="hover:text-primary transition-colors">
                      {g.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-black text-slate-900 dark:text-white mb-3">پشتیبانی</p>
              <ul className="space-y-2 font-bold text-slate-500 dark:text-slate-400">
                <li><Link href="/support" className="hover:text-primary transition-colors">تماس و تیکت</Link></li>
                <li><Link href="/terms" className="hover:text-primary transition-colors">قوانین و مقررات</Link></li>
                <li><Link href="/auth/login" className="hover:text-primary transition-colors">ورود به حساب</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-black text-slate-900 dark:text-white mb-3">ساعت پاسخ‌گویی</p>
              <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{legacyBrand.supportHours}</p>
            </div>
          </div>
          <p className="mt-10 pt-8 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400 font-bold">
            © ۲۰۲۶ پلتفرم قرارداد املاین. تمامی حقوق محفوظ است.
          </p>
        </div>
      </footer>
    </>
  );
}
