'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useClientTheme } from '@/context/ThemeContext';
import { useAuthStore, selectIsAdmin } from '@/store/authStore';
import { legacyEntryRoutes } from '@/content/legacySnapshot';
import Icon from '@/components/ui/Icon';

/** خانه + مهم‌ترین مسیرها؛ پروفایل از آیکون بالای صفحه در دسترس است */
const NAV_LINKS = [
  { label: 'خانه', href: '/' },
  ...legacyEntryRoutes.slice(0, 5),
  { label: 'استعلام', href: '/inquiry' },
];

function linkIsActive(href: string, pathname: string) {
  if (pathname === href) return true;
  if (href === '/') return pathname === '/';

  /** داشبورد: لیست و جزئیات قرارداد، نه ویزارد جدید / دعوت / استعلام داخلی */
  if (href === '/contracts') {
    if (pathname === '/contracts') return true;
    if (
      pathname.startsWith('/contracts/new') ||
      pathname.startsWith('/contracts/invite') ||
      pathname.startsWith('/contracts/inquiry')
    ) {
      return false;
    }
    return pathname.startsWith('/contracts/');
  }

  if (href === '/contracts/new') {
    return pathname === '/contracts/new' || pathname.startsWith('/contracts/new/');
  }

  if (href === '/commission/calculate') {
    return pathname === '/commission/calculate';
  }

  return pathname.startsWith(`${href}/`);
}

const iconBtn =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white/90 text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md active:scale-95 dark:border-slate-600/80 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-700';

export default function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useClientTheme();
  const { user, logout, isAuthenticated } = useAuthStore();
  const isAdmin = useAuthStore(selectIsAdmin);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-2xl dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent dark:via-primary/35" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 md:h-[4.25rem] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4 md:gap-10">
            <Link href="/" className="group flex shrink-0 items-center gap-3">
              <div
                className="relative flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-700 text-white shadow-lg shadow-primary/30 ring-2 ring-white/25 transition duration-300 group-hover:scale-[1.03] group-hover:shadow-xl group-hover:shadow-primary/35 dark:ring-white/10"
                aria-hidden
              >
                <Icon name="home" size={22} className="text-white" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex flex-col">
                <span className="gradient-text truncate text-lg font-black tracking-tighter md:text-xl">
                  املاین
                </span>
                <span className="hidden text-[9px] font-bold uppercase tracking-[0.22em] text-slate-400 sm:block">
                  قرارداد هوشمند
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex" aria-label="ناوبری اصلی">
              {NAV_LINKS.map((link) => {
                const active = linkIsActive(link.href, pathname);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative rounded-full px-4 py-2 text-[11px] font-black tracking-wide transition-all duration-200 ${
                      active
                        ? 'bg-primary/12 text-primary shadow-sm ring-1 ring-primary/20 dark:bg-primary/20 dark:ring-primary/30'
                        : 'text-slate-500 hover:bg-slate-100/90 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className={`${iconBtn} md:hidden`}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            >
              {mobileOpen ? <Icon name="x" size={20} strokeWidth={1.75} /> : <Icon name="menu" size={20} strokeWidth={1.75} />}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className={iconBtn}
              aria-label={theme === 'dark' ? 'فعال‌سازی حالت روشن' : 'فعال‌سازی حالت تیره'}
            >
              {theme === 'dark' ? (
                <Icon name="sun" size={19} strokeWidth={1.75} className="text-amber-500" />
              ) : (
                <Icon name="moon" size={19} strokeWidth={1.75} className="text-slate-600 dark:text-slate-300" />
              )}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="hidden items-center gap-1 sm:flex">
                  <Link
                    href="/profile"
                    className={`${iconBtn} ${
                      pathname === '/profile' || pathname.startsWith('/profile/')
                        ? 'ring-2 ring-primary/35 bg-primary/10 text-primary dark:bg-primary/15'
                        : ''
                    }`}
                    aria-label="پروفایل"
                    aria-current={pathname === '/profile' ? 'page' : undefined}
                  >
                    <Icon name="user" size={19} strokeWidth={1.75} />
                  </Link>
                  <Link
                    href="/settings"
                    className={`${iconBtn} ${
                      pathname === '/settings' || pathname.startsWith('/settings/')
                        ? 'ring-2 ring-primary/35 bg-primary/10 text-primary dark:bg-primary/15'
                        : ''
                    }`}
                    aria-label="تنظیمات"
                    aria-current={pathname === '/settings' ? 'page' : undefined}
                  >
                    <Icon name="palette" size={19} strokeWidth={1.75} />
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin/contracts"
                      className={`${iconBtn} ${
                        pathname.startsWith('/admin')
                          ? 'ring-2 ring-amber-500/40 bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                          : ''
                      }`}
                      aria-label="پنل مدیریت"
                      aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
                    >
                      <Icon name="shield" size={19} strokeWidth={1.75} />
                    </Link>
                  )}
                </div>
                <div className="hidden flex-col items-end sm:flex">
                  <span className="text-xs font-bold tabular-nums text-slate-800 dark:text-slate-100">{user?.mobile}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[9px] font-bold text-slate-400">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    آنلاین
                  </span>
                </div>
                <button type="button" onClick={logout} className="btn-secondary !rounded-xl !py-2 !px-3 text-[10px] font-black sm:!px-4">
                  خروج
                </button>
              </div>
            ) : (
              <Link
                href={
                  pathname.startsWith('/auth/')
                    ? '/auth/login'
                    : `/auth/login?redirect=${encodeURIComponent(pathname === '/' ? '/' : pathname)}`
                }
                className="btn-primary !rounded-xl !py-2.5 !px-5 text-xs font-black shadow-md sm:!px-7"
              >
                ورود
              </Link>
            )}
          </div>
        </div>

        {mobileOpen && (
          <>
            <button
              type="button"
              className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] md:hidden"
              aria-label="بستن منو"
              onClick={() => setMobileOpen(false)}
            />
            <nav
              id="mobile-navigation"
              className="relative z-50 flex flex-col gap-1 border-t border-slate-200/80 py-4 dark:border-slate-800 md:hidden"
              aria-label="منوی موبایل"
            >
              {NAV_LINKS.map((link) => {
                const active = linkIsActive(link.href, pathname);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-2xl border border-transparent px-4 py-3.5 text-sm font-black transition-all ${
                      active
                        ? 'border-primary/25 bg-primary/10 text-primary shadow-sm dark:bg-primary/15'
                        : 'text-slate-700 hover:border-slate-200 hover:bg-slate-50 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {isAuthenticated && (
                <div className="border-t border-slate-200/80 pt-3 dark:border-slate-800">
                  <p className="mb-2 px-4 text-[10px] font-black uppercase tracking-widest text-slate-400">حساب</p>
                  <Link
                    href="/profile"
                    className={`flex items-center gap-3 rounded-2xl border border-transparent px-4 py-3.5 text-sm font-black transition-all ${
                      pathname === '/profile'
                        ? 'border-primary/25 bg-primary/10 text-primary dark:bg-primary/15'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <Icon name="user" size={18} />
                    پروفایل
                  </Link>
                  <Link
                    href="/settings"
                    className={`flex items-center gap-3 rounded-2xl border border-transparent px-4 py-3.5 text-sm font-black transition-all ${
                      pathname === '/settings'
                        ? 'border-primary/25 bg-primary/10 text-primary dark:bg-primary/15'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <Icon name="palette" size={18} />
                    تنظیمات
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin/contracts"
                      className={`flex items-center gap-3 rounded-2xl border border-transparent px-4 py-3.5 text-sm font-black transition-all ${
                        pathname.startsWith('/admin')
                          ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <Icon name="shield" size={18} />
                      پنل مدیریت
                    </Link>
                  )}
                </div>
              )}
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
