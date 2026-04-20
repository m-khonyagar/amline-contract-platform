'use client';

import { useState, useEffect } from 'react';
import { useClientTheme } from '@/context/ThemeContext';
import Link from 'next/link';
import { getStatusLabel, getStatusColor } from '@/engine/stateMachine';

interface Contract {
  id: string;
  contractType: string;
  status: string;
  title?: string;
  createdAt: string;
}

const CONTRACT_TYPES: Record<string, string> = {
  RENT: 'اجاره',
  SALE: 'خرید و فروش',
  PRE_SALE: 'پیش‌فروش',
  PRE_PURCHASE: 'پیش‌خرید',
  PARTNERSHIP_CONSTRUCTION: 'مشارکت در ساخت',
  ASSIGNMENT: 'انتقال قرارداد',
  GENERAL_PROPERTY_AGREEMENT: 'قرارداد عمومی ملکی',
  LEASE_TO_OWN: 'اجاره به شرط تملیک',
  PARTITION: 'افراز',
  SETTLEMENT: 'صلح‌نامه',
};

export default function ContractsPage() {
  const { theme, toggleTheme } = useClientTheme();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('amline_contracts');
    if (stored) {
      setContracts(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const filteredContracts = contracts
    .filter(c => filter === 'ALL' || c.status === filter)
    .filter(c => !searchTerm ||
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      CONTRACT_TYPES[c.contractType]?.includes(searchTerm) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const statusCounts = {
    ALL: contracts.length,
    DRAFT: contracts.filter(c => c.status === 'DRAFT').length,
    ACTIVE: contracts.filter(c => c.status === 'ACTIVE').length,
    COMPLETED: contracts.filter(c => c.status === 'COMPLETED').length,
    EXPIRED: contracts.filter(c => c.status === 'EXPIRED').length,
  };

  const getStatusBadge = (status: string) => {
    const colorMap: Record<string, string> = {
      DRAFT: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
      AWAITING_COUNTERPARTY: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      AWAITING_SIGNATURES: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
      PARTIALLY_SIGNED: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
      AWAITING_PAYMENTS: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
      COMMISSION_PENDING: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
      UNDER_REVIEW: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      AWAITING_FIX: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      AWAITING_TRACKING: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
      ACTIVE: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      COMPLETED: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
      EXPIRED: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      RENEWAL_PENDING: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      AMENDMENT_PENDING: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
      CANCELLATION_PENDING: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      DISPUTE_OPEN: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      TERMINATED: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      ARCHIVED: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    };
    return colorMap[status] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">قراردادهای من</h1>
            <p className="text-muted-foreground mt-1">مدیریت و پیگیری قراردادهای املاک</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="btn btn-ghost btn-icon"
              title={theme === 'light' ? 'تاریک' : 'روشن'}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <Link href="/contracts/new" className="btn btn-primary">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              قرارداد جدید
            </Link>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="card p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="جستجو در قراردادها..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input w-full"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {Object.entries(statusCounts).map(([status, count]) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`btn whitespace-nowrap ${filter === status
                      ? 'btn-primary'
                      : 'btn-secondary'
                    }`}
                >
                  {status === 'ALL' ? 'همه' : getStatusLabel(status as any)} ({count})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Contracts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-6">
                <div className="skeleton h-4 w-3/4 mb-3"></div>
                <div className="skeleton h-3 w-1/2 mb-2"></div>
                <div className="skeleton h-3 w-2/3"></div>
              </div>
            ))}
          </div>
        ) : filteredContracts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <svg className="w-12 h-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">قراردادی یافت نشد</h3>
            <p className="text-muted-foreground mb-6">شروع به ایجاد قرارداد جدید کنید</p>
            <Link href="/contracts/new" className="btn btn-primary">
              ایجاد اولین قرارداد
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredContracts.map((contract, index) => (
              <Link
                key={contract.id}
                href={`/contracts/${contract.id}`}
                className={`card card-hover p-6 block animate-fade-up`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <span className="text-xl">📋</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground line-clamp-1">
                        {contract.title || CONTRACT_TYPES[contract.contractType] || contract.contractType}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        #{contract.id.slice(0, 8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <span className={`badge ${getStatusBadge(contract.status)}`}>
                    {getStatusLabel(contract.status as any)}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {new Date(contract.createdAt).toLocaleDateString('fa-IR')}
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {CONTRACT_TYPES[contract.contractType]}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">مشاهده جزئیات</span>
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Stats Footer */}
        <div className="mt-12 card p-6">
          <h3 className="font-semibold text-foreground mb-4">آمار قراردادها</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{statusCounts.ALL}</div>
              <div className="text-sm text-muted-foreground">کل قراردادها</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{statusCounts.ACTIVE}</div>
              <div className="text-sm text-muted-foreground">قراردادهای فعال</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{statusCounts.DRAFT}</div>
              <div className="text-sm text-muted-foreground">پیش‌نویس</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{statusCounts.COMPLETED}</div>
              <div className="text-sm text-muted-foreground">تکمیل شده</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}