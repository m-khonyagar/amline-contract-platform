'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { calculateCommission, formatCurrency } from '@/services/commission';
import type { ContractType } from '@/types/contract';

const CONTRACT_TYPES = [
  { value: 'RENT', label: 'اجاره' },
  { value: 'SALE', label: 'خرید و فروش' },
  { value: 'PRE_SALE', label: 'پیش‌فروش' },
  { value: 'PARTNERSHIP_CONSTRUCTION', label: 'مشارکت در ساخت' },
  { value: 'ASSIGNMENT', label: 'انتقال قرارداد' },
  { value: 'LEASE_TO_OWN', label: 'اجاره به شرط تملیک' },
];

export default function CalculatorView() {
  const [contractType, setContractType] = useState<ContractType>('RENT');
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState<ReturnType<typeof calculateCommission> | null>(null);

  useEffect(() => {
    if (amount) {
      const numAmount = parseInt(amount.replace(/[^\d]/g, ''), 10);
      if (numAmount > 0) {
        setResult(calculateCommission(contractType, numAmount));
      }
    } else {
      setResult(null);
    }
  }, [amount, contractType]);

  return (
    <main id="page-main" className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">محاسبه کمیسیون</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 font-medium">
          مبلغ را وارد کنید؛ کمیسیون و مالیات بر ارزش افزوده به‌صورت تقریبی محاسبه می‌شود.
        </p>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 mb-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              نوع قرارداد
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CONTRACT_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setContractType(type.value as ContractType)}
                  className={`py-3 rounded-lg border-2 text-center text-sm transition-colors ${
                    contractType === type.value
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/40 dark:border-primary-500'
                      : 'border-slate-200 dark:border-slate-600 hover:border-primary-300 dark:hover:border-primary-600'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              مبلغ قرارداد (تومان)
            </label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="۱۰۰,۰۰۰,۰۰۰"
              className="input-field text-lg text-left font-mono"
              dir="ltr"
              lang="en"
            />
          </div>

          {result && (
            <div className="mt-8 p-4 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-950/30 dark:to-slate-800 rounded-xl border border-primary-100/80 dark:border-primary-900/50">
              <h3 className="font-semibold text-lg mb-4 text-slate-900 dark:text-white">نتیجه</h3>
              <div className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
                <div className="flex justify-between gap-4">
                  <span>مبلغ قرارداد</span>
                  <span className="font-medium font-mono tabular-nums">{formatCurrency(result.amount)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>درصد کمیسیون</span>
                  <span className="font-medium">{result.commissionRate}%</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-primary-200/80 dark:border-primary-800">
                  <span className="font-medium">کمیسیون</span>
                  <span className="font-bold text-lg font-mono tabular-nums">
                    {formatCurrency(result.commissionAmount)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>مالیات بر ارزش افزوده ({result.vatPercent}%)</span>
                  <span className="font-mono tabular-nums">{formatCurrency(result.vatAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-primary-300 dark:border-primary-800 text-lg font-bold">
                  <span>مجموع قابل پرداخت</span>
                  <span className="text-primary-700 dark:text-primary-400 font-mono tabular-nums">
                    {formatCurrency(result.totalWithVat)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link href="/contracts/new" className="btn-primary inline-block">
            شروع قرارداد با این مبلغ
          </Link>
        </div>
      </div>
    </main>
  );
}
