'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supportApi } from '@/lib/api';
import { legacyBrand, legacySupportFaq } from '@/content/legacySnapshot';
import Header from '@/components/Header';
import Icon from '@/components/ui/Icon';

const CATEGORIES = [
  { value: 'CONTRACT', label: 'قرارداد' },
  { value: 'PAYMENT', label: 'پرداخت' },
  { value: 'SIGNATURE', label: 'امضا' },
  { value: 'TRACKING', label: 'رهگیری' },
  { value: 'LEGAL', label: 'حقوقی' },
  { value: 'AGENCY', label: 'همکاری مشاوران' },
  { value: 'PROFILE', label: 'حساب کاربری' },
  { value: 'OTHER', label: 'سایر' },
];

export default function SupportPage() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    category: 'CONTRACT',
    description: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Array<{ id: string; subject: string; status: string; createdAt: string }>>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketsLoadError, setTicketsLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTickets() {
      try {
        setTicketsLoadError(null);
        const res = (await supportApi.listTickets()) as { items?: { id: string; subject: string; status: string; createdAt: string }[] };
        setTickets(
          (res.items || []).map((t) => ({
            id: t.id,
            subject: t.subject,
            status: t.status,
            createdAt: t.createdAt,
          }))
        );
      } catch (e) {
        setTicketsLoadError(e instanceof Error ? e.message : 'بارگذاری تیکت‌ها ممکن نشد.');
      } finally {
        setTicketsLoading(false);
      }
    }
    loadTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await supportApi.createTicket({
        subject: form.subject,
        category: form.category,
        description: form.description,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت تیکت ناموفق بود');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <>
        <Header />
        <main id="page-main" className="flex min-h-[70vh] flex-grow items-center justify-center px-4 py-16">
          <div className="glass-card max-w-md text-center">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Icon name="check" size={32} strokeWidth={2} />
            </div>
            <h2 className="mb-2 text-xl font-black text-slate-900 dark:text-white">تیکت ثبت شد</h2>
            <p className="mb-6 text-sm font-medium text-slate-500 dark:text-slate-400">کارشناسان ما به‌زودی پاسخ می‌دهند.</p>
            <button type="button" onClick={() => router.push('/')} className="btn-primary w-full sm:w-auto">
              بازگشت به خانه
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="page-main" className="mx-auto max-w-2xl flex-grow px-4 py-8 md:py-12">
        <div className="mb-8 text-center md:text-right">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">پشتیبانی</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">چطور می‌توانیم کمک کنیم؟</h1>
        </div>

        <div className="glass-card mb-8 !p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/20">
                <Icon name="bell" size={24} strokeWidth={1.65} />
              </div>
              <div>
                <p className="font-black text-slate-900 dark:text-white">راه ارتباط سریع</p>
                <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">{legacyBrand.supportHours}</p>
              </div>
            </div>
            <a
              href={`tel:${legacyBrand.supportPhone}`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-black text-white shadow-lg shadow-primary/25 transition hover:bg-primary-700"
            >
              <Icon name="phone" size={18} className="text-white opacity-95" strokeWidth={2} />
              {legacyBrand.supportPhone}
            </a>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white">
            <Icon name="doc" size={22} className="text-primary" strokeWidth={1.65} />
            سوالات متداول
          </h2>
          <div className="space-y-2">
            {legacySupportFaq.map((faq, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 dark:border-slate-700 dark:bg-slate-900/60"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-right transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                >
                  <span className="font-bold text-slate-800 dark:text-slate-100">{faq.question}</span>
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-lg font-black transition-colors ${
                      openFaq === index
                        ? 'border-primary/30 bg-primary/10 text-primary'
                        : 'border-slate-200 dark:border-slate-600 text-slate-400'
                    }`}
                  >
                    {openFaq === index ? '−' : '+'}
                  </span>
                </button>
                {openFaq === index && (
                  <div className="border-t border-slate-100 px-4 pb-4 pt-0 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    <p className="pt-4">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mb-6 text-center">
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className={showForm ? 'btn-secondary' : 'btn-primary'}
          >
            {showForm ? 'بستن فرم' : 'ثبت تیکت جدید'}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="card-modern space-y-5 !rounded-2xl !p-6 md:!p-8"
          >
            {error && (
              <div className="flex items-center gap-2 rounded-2xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm font-bold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                <Icon name="alert" size={18} />
                {error}
              </div>
            )}
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">موضوع</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="مثلاً مشکل در امضای قرارداد"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">دسته</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300">توضیحات</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="شرح کامل مشکل یا درخواست..."
                className="input-field min-h-[120px] resize-y"
                rows={4}
                required
              />
            </div>

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Icon name="loading" size={20} className="animate-spin text-white" />
                  در حال ارسال...
                </span>
              ) : (
                'ارسال تیکت'
              )}
            </button>
          </form>
        )}

        <div className="mt-10">
          <h2 className="mb-4 text-lg font-black text-slate-900 dark:text-white">تیکت‌های اخیر</h2>
          {ticketsLoadError && (
            <div
              role="status"
              className="mb-4 rounded-2xl border border-amber-200/90 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
            >
              {ticketsLoadError} اگر وارد نشده‌اید،{' '}
              <Link href="/auth/login?redirect=/support" className="text-primary underline underline-offset-2">
                وارد حساب شوید
              </Link>
              .
            </div>
          )}
          {ticketsLoading ? (
            <div className="panel-muted animate-pulse font-medium text-slate-500">در حال دریافت...</div>
          ) : tickets.length ? (
            <div className="space-y-2">
              {tickets.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="panel-muted flex items-center justify-between gap-4 !rounded-2xl transition-colors hover:border-primary/20"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-800 dark:text-slate-100">{t.subject}</p>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {new Date(t.createdAt).toLocaleDateString('fa-IR')}
                    </p>
                  </div>
                  <span className={`status-badge shrink-0 ${t.status === 'OPEN' ? 'status-badge-warning' : 'status-badge-success'}`}>
                    {t.status === 'OPEN' ? 'باز' : 'بسته'}
                  </span>
                </div>
              ))}
            </div>
          ) : ticketsLoadError ? null : (
            <div className="empty-state text-sm font-medium text-slate-500 dark:text-slate-400">هنوز تیکتی ثبت نکرده‌اید.</div>
          )}
        </div>
      </main>
    </>
  );
}
