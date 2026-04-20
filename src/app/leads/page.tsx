'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const INQUIRY_TYPES = [
  { value: 'RENT', label: 'اجاره' },
  { value: 'SALE', label: 'خرید' },
  { value: 'PRE_SALE', label: 'پیش‌فروش' },
  { value: 'CONSULT', label: 'مشاوره' },
];

const PROVINCES = [
  'تهران', 'البرز', 'مازندران', 'گیلان', 'خراسان رضوی', 'اصفهان', 'فارس', 'خوزستان',
  'آذربایجان شرقی', 'کرمان', 'سیستان و بلوچستان', 'سایر'
];

const BUDGET_RANGES = [
  { value: '0-500M', label: 'تا ۵۰۰ میلیون' },
  { value: '500M-1B', label: '۵۰۰ میلیون تا ۱ میلیارد' },
  { value: '1B-3B', label: '۱ تا ۳ میلیارد' },
  { value: '3B-5B', label: '۳ تا ۵ میلیارد' },
  { value: '5B+', label: 'بیش از ۵ میلیارد' },
];

export default function LeadsPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    inquiryType: 'RENT',
    province: '',
    city: '',
    budgetRange: '',
    description: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const leads = JSON.parse(localStorage.getItem('amline_leads') || '[]');
    leads.push({
      id: crypto.randomUUID(),
      ...form,
      createdAt: new Date().toISOString(),
      status: 'NEW',
    });
    localStorage.setItem('amline_leads', JSON.stringify(leads));
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl p-8 max-w-md">
          <div className="text-5xl mb-4">✓</div>
          <h2 className="text-xl font-bold mb-2">ثبت شد!</h2>
          <p className="text-gray-500 mb-4">درخواست شما با موفقیت ثبت شد. کارشناسان ما به زودی با شما تماس می‌گیرند.</p>
          <button onClick={() => router.push('/')} className="btn-primary">
            بازگشت به صفحه اصلی
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">ثبت نیازمندی</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">نام شما</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="علی محمدی"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">شماره موبایل <span className="text-red-500">*</span></label>
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="09123456789"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">نوع نیاز <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-4 gap-2">
              {INQUIRY_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setForm({ ...form, inquiryType: type.value })}
                  className={`py-2 rounded-lg border-2 text-center text-sm transition-colors ${form.inquiryType === type.value
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200'
                    }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">استان</label>
            <select
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              className="input-field"
            >
              <option value="">انتخاب کنید</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">بودجه</label>
            <select
              value={form.budgetRange}
              onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
              className="input-field"
            >
              <option value="">انتخاب کنید</option>
              {BUDGET_RANGES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="توضیحات بیشتر درباره نیازمندی شما..."
              className="input-field"
              rows={3}
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            ثبت نیازمندی
          </button>
        </form>
      </div>
    </div>
  );
}