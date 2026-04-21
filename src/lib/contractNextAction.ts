import type { ContractStatus } from '@/types/contract';

/** راهنمای کوتاه «اقدام بعدی» برای کارت داشبورد — بدون تغییر state ماشین بک‌اند */
export function getNextActionHint(status: string): string {
  const map: Partial<Record<ContractStatus, string>> = {
    DRAFT: 'ادامهٔ تکمیل ویزارد',
    AWAITING_COUNTERPARTY: 'پیگیری یا ارسال دعوت',
    AWAITING_SIGNATURES: 'امضای طرفین',
    AWAITING_PAYMENTS: 'تکمیل پرداخت‌ها',
    COMMISSION_PENDING: 'پرداخت کمیسیون',
    UNDER_REVIEW: 'منتظر تأیید کارشناس',
    ACTIVE: 'رهگیری یا تمدید',
    COMPLETED: 'بایگانی / دانلود',
    EXPIRED: 'تمدید یا قرارداد جدید',
    TERMINATED: 'مشاهدهٔ وضعیت',
  };
  return map[status as ContractStatus] ?? 'مشاهدهٔ جزئیات قرارداد';
}
