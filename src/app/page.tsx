'use client';

import Link from 'next/link';
import { useClientTheme } from '@/context/ThemeContext';
import { getStatusLabel } from '@/engine/stateMachine';

export default function Home() {
  const { theme, toggleTheme } = useClientTheme();

  const features = [
    { icon: '📝', title: '۱۲ نوع قرارداد', desc: 'اجاره، خرید، مشارکت و...' },
    { icon: '✍️', title: 'امضای OTP', desc: 'دیجیتال و قانونی' },
    { icon: '🏠', title: '۱۷ مرحله ویزارد', desc: 'فرآیند کامل' },
    { icon: '🧮', title: 'محاسبه کمیسیون', desc: 'خودکار با VAT' },
    { icon: '📋', title: '۲۷ وضعیت', desc: 'کامل تراکنش' },
    { icon: '🔔', title: '۲۰ موتور', desc: 'یکپارچه' },
  ];

  const quickActions = [
    { href: '/contracts/new', label: 'قرارداد جدید', icon: '📝', color: 'bg-blue-500 hover:bg-blue-600' },
    { href: '/contracts', label: 'قراردادها', icon: '📋', color: 'bg-green-500 hover:bg-green-600' },
    { href: '/calculator', label: 'ماشین حساب', icon: '🧮', color: 'bg-purple-500 hover:bg-purple-600' },
    { href: '/leads', label: 'ثبت نیاز', icon: '💼', color: 'bg-orange-500 hover:bg-orange-600' },
    { href: '/support', label: 'پشتیبانی', icon: '🎧', color: 'bg-red-500 hover:bg-red-600' },
    { href: '/settings', label: 'تنظیمات', icon: '⚙️', color: 'bg-gray-500 hover:bg-gray-600' },
  ];

  const stats = [
    { label: 'قراردادهای ایجاد شده', value: '۱۰۰۰+', icon: '📊' },
    { label: 'کاربران فعال', value: '۵۰۰+', icon: '👥' },
    { label: 'رضایت مشتریان', value: '۹۸%', icon: '⭐' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold gradient-text">
                املاین
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleTheme}
                className="btn btn-ghost btn-icon"
                title={theme === 'light' ? 'تاریک' : 'روشن'}
              >
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              <Link href="/settings" className="btn btn-ghost">
                تنظیمات
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            پلتفرم دیجیتال قرارداد املاک
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 animate-fade-up">
            املاین <span className="gradient-text">🏠</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8 animate-fade-up stagger-1">
            پلتفرم یکپارچه قرارداد املاک ایران - از پیش‌نویس تا امضا دیجیتال
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up stagger-2">
            <Link href="/contracts/new" className="btn btn-primary btn-lg">
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              شروع قرارداد جدید
            </Link>
            <Link href="/calculator" className="btn btn-outline btn-lg">
              ماشین حساب کمیسیون
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
          {quickActions.map((action, index) => (
            <Link
              key={action.href}
              href={action.href}
              className={`card card-hover p-6 text-center animate-fade-up`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-3xl mb-3">{action.icon}</div>
              <div className="font-semibold text-foreground">{action.label}</div>
            </Link>
          ))}
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="card p-6 text-center animate-fade-up"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <div className="text-3xl mb-3">{stat.icon}</div>
              <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
              <div className="text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="card p-4 text-center animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-2xl mb-2">{feature.icon}</div>
              <h3 className="font-semibold text-foreground text-sm mb-1">{feature.title}</h3>
              <p className="text-xs text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Contract Types */}
        <div className="card p-8 mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">انواع قرارداد</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/contracts/new?type=RENT" className="group">
              <div className="card card-hover p-6 text-center group-hover:border-primary/50 transition-all">
                <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-blue-100 dark:bg-blue-900 flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
                  <span className="text-3xl">🏠</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2">قرارداد اجاره</h3>
                <p className="text-sm text-muted-foreground">اجاره مسکن، مغازه، دفتر اداری</p>
                <div className="mt-4 text-primary font-medium group-hover:underline">ایجاد قرارداد →</div>
              </div>
            </Link>

            <Link href="/contracts/new?type=SALE" className="group">
              <div className="card card-hover p-6 text-center group-hover:border-primary/50 transition-all">
                <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-green-100 dark:bg-green-900 flex items-center justify-center group-hover:bg-green-200 dark:group-hover:bg-green-800 transition-colors">
                  <span className="text-3xl">💰</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2">خرید و فروش</h3>
                <p className="text-sm text-muted-foreground">فروش آپارتمان، زمین، تجاری</p>
                <div className="mt-4 text-primary font-medium group-hover:underline">ایجاد قرارداد →</div>
              </div>
            </Link>

            <Link href="/contracts/new?type=PARTNERSHIP_CONSTRUCTION" className="group">
              <div className="card card-hover p-6 text-center group-hover:border-primary/50 transition-all">
                <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-purple-100 dark:bg-purple-900 flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-800 transition-colors">
                  <span className="text-3xl">🏗️</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2">مشارکت در ساخت</h3>
                <p className="text-sm text-muted-foreground">سرمایه‌گذاری در پروژه‌های ساختمانی</p>
                <div className="mt-4 text-primary font-medium group-hover:underline">ایجاد قرارداد →</div>
              </div>
            </Link>
          </div>
        </div>

        {/* Status Overview */}
        <div className="card p-8 mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">وضعیت‌های قرارداد</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              'DRAFT', 'AWAITING_COUNTERPARTY', 'AWAITING_SIGNATURES', 'PARTIALLY_SIGNED',
              'AWAITING_PAYMENTS', 'COMMISSION_PENDING', 'UNDER_REVIEW', 'ACTIVE',
              'COMPLETED', 'EXPIRED', 'RENEWAL_PENDING', 'AMENDMENT_PENDING',
              'CANCELLATION_PENDING', 'DISPUTE_OPEN', 'TERMINATED', 'ARCHIVED'
            ].map((status) => (
              <div key={status} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                <span className={`w-3 h-3 rounded-full ${
                  status === 'ACTIVE' ? 'bg-green-500' : 
                  status === 'DRAFT' ? 'bg-gray-500' :
                  status === 'EXPIRED' || status === 'TERMINATED' ? 'bg-red-500' :
                  status === 'COMPLETED' ? 'bg-gray-500' :
                  'bg-blue-500'
                }`}></span>
                <span className="text-sm text-muted-foreground">{getStatusLabel(status as any)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="card p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-foreground mb-4">آماده شروع هستید؟</h2>
            <p className="text-muted-foreground mb-6">
              در کمتر از ۵ دقیقه اولین قرارداد خود را ایجاد کنید
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contracts/new" className="btn btn-primary btn-lg">
                شروع رایگان
              </Link>
              <Link href="/support" className="btn btn-ghost btn-lg">
                تماس با پشتیبانی
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-muted-foreground">
          <p>© ۲۰۲۶ املاین - پلتفرم دیجیتال قرارداد املاک</p>
          <p className="text-sm mt-2">نسخه ۱.۰ - طراحی شده برای ایران</p>
        </footer>
      </div>
    </div>
  );
}