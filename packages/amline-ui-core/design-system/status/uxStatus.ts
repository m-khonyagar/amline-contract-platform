/**
 * وضعیت‌های سطح محصول (نمایش) — می‌توانند به وضعیت‌های فنی `ContractStatus` نگاشت شوند.
 */
export type UxContractStatus =
  | 'DRAFT'
  | 'INCOMPLETE'
  | 'WAITING_PARTY'
  | 'PAYMENT_PENDING'
  | 'PAID'
  | 'SIGN_PENDING'
  | 'SIGNED'
  | 'UNDER_REVIEW'
  | 'COMPLETED'
  | 'REJECTED';

export interface UxStatusMeta {
  label: string;
  nextAction: string;
  tone: 'neutral' | 'info' | 'warning' | 'success' | 'error';
}

export const UX_STATUS_MAP: Record<UxContractStatus, UxStatusMeta> = {
  DRAFT: { label: 'پیش‌نویس', nextAction: 'تکمیل اطلاعات و ادامهٔ ویزارد', tone: 'neutral' },
  INCOMPLETE: { label: 'ناقص', nextAction: 'رفع فیلدهای الزامی', tone: 'warning' },
  WAITING_PARTY: { label: 'در انتظار طرف مقابل', nextAction: 'پیگیری یا ارسال دعوت', tone: 'info' },
  PAYMENT_PENDING: { label: 'در انتظار پرداخت', nextAction: 'پرداخت کمیسیون/هزینه', tone: 'warning' },
  PAID: { label: 'پرداخت‌شده', nextAction: 'امضا یا مرحلهٔ بعد', tone: 'success' },
  SIGN_PENDING: { label: 'در انتظار امضا', nextAction: 'امضای طرفین', tone: 'warning' },
  SIGNED: { label: 'امضا شده', nextAction: 'بررسی نهایی / رهگیری', tone: 'success' },
  UNDER_REVIEW: { label: 'در حال بررسی', nextAction: 'منتظر تأیید کارشناس', tone: 'info' },
  COMPLETED: { label: 'تکمیل‌شده', nextAction: 'بایگانی یا تمدید', tone: 'success' },
  REJECTED: { label: 'رد / فسخ', nextAction: 'مشاهدهٔ دلیل یا تماس پشتیبانی', tone: 'error' },
};
