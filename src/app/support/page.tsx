'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const FAQS = [
  {
    question: 'چگونه قرارداد جدید ایجاد کنم؟',
    answer: 'از دکمه "قرارداد جدید" در صفحه اصلی استفاده کنید. مراحل ویزارد شما را راهنمایی می‌کند.',
  },
  {
    question: 'کمیسیون چگونه محاسبه می‌شود؟',
    answer: 'از ماشین حساب کمیسیون در صفحه اصلی استفاده کنید. مبلغ قرارداد را وارد کنید تا کمیسیون محاسبه شود.',
  },
  {
    question: 'امضای دیجیتال چگونه انجام می‌شود؟',
    answer: 'پس از تکمیل قرارداد، کد OTP به شماره موبایل شما ارسال می‌شود. این کد را وارد کنید.',
  },
  {
    question: 'رهگیری املاک چیست؟',
    answer: 'کد رهگیری از سازمان ثبت اسناد دریافت می‌شود و وضعیت نقل و انتقال ملک را پیگیری می‌کند.',
  },
];

const CATEGORIES = [
  { value: 'CONTRACT', label: 'قرارداد' },
  { value: 'PAYMENT', label: 'پرداخت' },
  { value: 'SIGNATURE', label: 'امضا' },
  { value: 'TRACKING', label: 'رهگیری' },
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tickets = JSON.parse(localStorage.getItem('amline_tickets') || '[]');
    tickets.push({
      id: crypto.randomUUID(),
      ...form,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem('amline_tickets', JSON.stringify(tickets));
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl p-8 max-w-md">
          <div className="text-5xl mb-4">✓</div>
          <h2 className="text-xl font-bold mb-2">تیکت ثبت شد!</h2>
          <p className="text-gray-500 mb-4">کارشناسان ما به زودی پاسخ می‌دهند.</p>
          <button onClick={() => router.push('/')} className="btn-primary">
            بازگشت
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">پشتیبانی</h1>

        <div className="mb-6">
          <h2 className="font-semibold mb-3">سوالات متداول</h2>
          <div className="space-y-2">
            {FAQS.map((faq, index) => (
              <div key={index} className="bg-white rounded-xl overflow-hidden border border-gray-200">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full p-4 text-right flex justify-between items-center"
                >
                  <span className="font-medium">{faq.question}</span>
                  <span className="text-primary-600 text-xl">{openFaq === index ? '−' : '+'}</span>
                </button>
                {openFaq === index && (
                  <div className="px-4 pb-4 text-gray-600 text-sm">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary"
          >
            {showForm ? 'انصراف' : 'ثبت تیکت جدید'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">موضوع</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="مشکل در امضای قرارداد"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">دسته</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="توضیحات مشکل..."
                className="input-field"
                rows={4}
                required
              />
            </div>

            <button type="submit" className="btn-primary w-full">
              ارسال تیکت
            </button>
          </form>
        )}
      </div>
    </div>
  );
}