'use client';

import { useState, useEffect } from 'react';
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

export default function CalculatorPage() {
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

  const formatInput = (value: string) => {
    const num = parseInt(value.replace(/[^\d]/g, ''), 10);
    if (isNaN(num)) return '';
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">ماشین حساب کمیسیون</h1>

        <div className="bg-white rounded-xl p-6 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">نوع قرارداد</label>
            <div className="grid grid-cols-3 gap-2">
              {CONTRACT_TYPES.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setContractType(type.value as ContractType)}
                  className={`py-3 rounded-lg border-2 text-center transition-colors ${
                    contractType === type.value
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">مبلغ قرارداد (تومان)</label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="۱۰۰,۰۰۰,۰۰۰"
              className="input-field text-lg text-left"
            />
          </div>

          {result && (
            <div className="mt-8 p-4 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl">
              <h3 className="font-semibold text-lg mb-4">محاسبه کمیسیون</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>مبلغ قرارداد:</span>
                  <span className="font-medium">{formatCurrency(result.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>درصد کمیسیون:</span>
                  <span className="font-medium">{result.commissionRate}%</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-primary-200">
                  <span className="font-medium">کمیسیون:</span>
                  <span className="font-bold text-lg">{formatCurrency(result.commissionAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>مالیات بر ارزش افزوده ({result.vatPercent}%):</span>
                  <span>{formatCurrency(result.vatAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-primary-300 text-lg font-bold">
                  <span>مجموع:</span>
                  <span className="text-primary-700">{formatCurrency(result.totalWithVat)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="text-center">
          <a href="/contracts/new" className="btn-primary inline-block">
            شروع قرارداد با این مبلغ
          </a>
        </div>
      </div>
    </div>
  );
}