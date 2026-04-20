import type { ContractStatus } from '@/types/contract';

export interface StateTransition {
  from: ContractStatus;
  to: ContractStatus;
  trigger: string;
  guard?: string;
}

export const CONTRACT_STATE_MACHINE: StateTransition[] = [
  { from: 'DRAFT', to: 'AWAITING_COUNTERPARTY', trigger: 'INVITE_SENT' },
  { from: 'DRAFT', to: 'EXPIRED', trigger: 'NO_RESPONSE', guard: '72h' },
  { from: 'AWAITING_COUNTERPARTY', to: 'AWAITING_SIGNATURES', trigger: 'COUNTERPARTY_ACCEPTED' },
  { from: 'AWAITING_COUNTERPARTY', to: 'AWAITING_COUNTERPARTY_FIX', trigger: 'COUNTERPARTY_REQUEST_FIX' },
  { from: 'AWAITING_COUNTERPARTY', to: 'EXPIRED', trigger: 'NO_RESPONSE', guard: '72h' },
  { from: 'AWAITING_COUNTERPARTY_FIX', to: 'AWAITING_COUNTERPARTY', trigger: 'FIX_SUBMITTED' },
  { from: 'AWAITING_COUNTERPARTY_FIX', to: 'EXPIRED', trigger: 'NO_FIX', guard: '72h' },
  { from: 'AWAITING_SIGNATURES', to: 'PARTIALLY_SIGNED', trigger: 'PARTIAL_SIGNATURE' },
  { from: 'AWAITING_SIGNATURES', to: 'AWAITING_PAYMENTS', trigger: 'ALL_SIGNED' },
  { from: 'AWAITING_SIGNATURES', to: 'EXPIRED', trigger: 'NO_COMPLETION', guard: '7d' },
  { from: 'PARTIALLY_SIGNED', to: 'AWAITING_PAYMENTS', trigger: 'ALL_SIGNED' },
  { from: 'PARTIALLY_SIGNED', to: 'EXPIRED', trigger: 'NO_COMPLETION', guard: '7d' },
  { from: 'AWAITING_PAYMENTS', to: 'COMMISSION_PENDING', trigger: 'PAYMENT_COMPLETE' },
  { from: 'AWAITING_PAYMENTS', to: 'CANCELLATION_PENDING', trigger: 'NO_PAYMENT', guard: '5d' },
  { from: 'COMMISSION_PENDING', to: 'UNDER_REVIEW', trigger: 'COMMISSION_PAID' },
  { from: 'UNDER_REVIEW', to: 'AWAITING_FIX', trigger: 'REVIEW_REJECTED' },
  { from: 'UNDER_REVIEW', to: 'AWAITING_TRACKING', trigger: 'REVIEW_APPROVED' },
  { from: 'UNDER_REVIEW', to: 'ACTIVE', trigger: 'REVIEW_APPROVED_NO_TRACKING' },
  { from: 'AWAITING_FIX', to: 'UNDER_REVIEW', trigger: 'FIX_SUBMITTED' },
  { from: 'AWAITING_FIX', to: 'TERMINATED', trigger: 'NO_FIX', guard: '7d' },
  { from: 'AWAITING_TRACKING', to: 'ACTIVE', trigger: 'TRACKING_COMPLETE' },
  { from: 'AWAITING_TRACKING', to: 'OPS_FOLLOWUP', trigger: 'PROVIDER_ERROR' },
  { from: 'OPS_FOLLOWUP', to: 'ACTIVE', trigger: 'RESOLVED' },
  { from: 'OPS_FOLLOWUP', to: 'TERMINATED', trigger: 'UNRESOLVED', guard: '14d' },
  { from: 'ACTIVE', to: 'COMPLETED', trigger: 'CONTRACT_ENDED' },
  { from: 'ACTIVE', to: 'RENEWAL_PENDING', trigger: 'RENEWAL_REQUESTED' },
  { from: 'ACTIVE', to: 'AMENDMENT_PENDING', trigger: 'AMENDMENT_REQUESTED' },
  { from: 'ACTIVE', to: 'CORRECTION_PENDING', trigger: 'CORRECTION_REQUESTED' },
  { from: 'ACTIVE', to: 'CANCELLATION_PENDING', trigger: 'CANCELLATION_REQUESTED' },
  { from: 'ACTIVE', to: 'DISPUTE_OPEN', trigger: 'DISPUTE_SUBMITTED' },
  { from: 'ACTIVE', to: 'PENDING_CONDITION', trigger: 'CONDITION_PENDING' },
  { from: 'ACTIVE', to: 'WAITING_FOR_THIRD_PARTY', trigger: 'EXTERNAL_APPROVAL_NEEDED' },
  { from: 'PENDING_CONDITION', to: 'ACTIVE', trigger: 'CONDITION_SATISFIED' },
  { from: 'PENDING_CONDITION', to: 'SUSPENDED', trigger: 'CONDITION_FAILED_SOFT' },
  { from: 'PENDING_CONDITION', to: 'TERMINATED', trigger: 'CONDITION_FAILED_HARD' },
  { from: 'WAITING_FOR_THIRD_PARTY', to: 'ACTIVE', trigger: 'THIRD_PARTY_APPROVED' },
  { from: 'RENEWAL_PENDING', to: 'ACTIVE', trigger: 'RENEWAL_COMPLETE' },
  { from: 'RENEWAL_PENDING', to: 'EXPIRED', trigger: 'NO_RENEWAL' },
  { from: 'AMENDMENT_PENDING', to: 'ACTIVE', trigger: 'AMENDMENT_COMPLETE' },
  { from: 'CORRECTION_PENDING', to: 'ACTIVE', trigger: 'CORRECTION_COMPLETE' },
  { from: 'CANCELLATION_PENDING', to: 'MUTUALLY_CANCELLED', trigger: 'MUTUAL_CANCELLATION' },
  { from: 'CANCELLATION_PENDING', to: 'TERMINATED', trigger: 'UNILATERAL_TERMINATION' },
  { from: 'DISPUTE_OPEN', to: 'RESOLVED', trigger: 'RESOLVED' },
  { from: 'DISPUTE_OPEN', to: 'SUSPENDED', trigger: 'JUDICIAL_FREEZE' },
  { from: 'DISPUTE_OPEN', to: 'TERMINATED', trigger: 'TERMINATED' },
  { from: 'SUSPENDED', to: 'ACTIVE', trigger: 'SUSPENSION_LIFTED' },
  { from: 'SUSPENDED', to: 'INVALIDATED', trigger: 'INVALIDATION_FINAL' },
  { from: 'COMPLETED', to: 'ARCHIVED', trigger: 'ARCHIVE' },
  { from: 'EXPIRED', to: 'RENEWAL_PENDING', trigger: 'RENEWAL_REQUESTED' },
  { from: 'EXPIRED', to: 'ARCHIVED', trigger: 'ARCHIVE' },
  { from: 'MUTUALLY_CANCELLED', to: 'ARCHIVED', trigger: 'ARCHIVE' },
  { from: 'TERMINATED', to: 'ARCHIVED', trigger: 'ARCHIVE' },
  { from: 'RESOLVED', to: 'ARCHIVED', trigger: 'ARCHIVE' },
  { from: 'INVALIDATED', to: 'ARCHIVED', trigger: 'ARCHIVE' },
];

export const STATUS_LABELS: Record<ContractStatus, string> = {
  DRAFT: 'پیش‌نویس',
  AWAITING_COUNTERPARTY: 'در انتظار تأیید طرف مقابل',
  AWAITING_COUNTERPARTY_FIX: 'درخواست اصلاح از طرف مقابل',
  AWAITING_SIGNATURES: 'منتظر امضا',
  PARTIALLY_SIGNED: 'بخشی امضا شده',
  AWAITING_PAYMENTS: 'منتظر پرداخت',
  COMMISSION_PENDING: 'منتظر کمیسیون',
  UNDER_REVIEW: 'در حال بررسی',
  AWAITING_FIX: 'نیاز به رفع نقص',
  AWAITING_TRACKING: 'در حال صدور رهگیری',
  OPS_FOLLOWUP: 'پیگیری توسط املاین',
  WAITING_FOR_THIRD_PARTY: 'منتظر تأیید ثالث',
  PENDING_CONDITION: 'موعود به شرط',
  ACTIVE: 'فعال',
  COMPLETED: 'پایان‌یافته',
  EXPIRED: 'منقضی شده',
  RENEWAL_PENDING: 'تمدید در جریان',
  AMENDMENT_PENDING: 'متمم در جریان',
  CORRECTION_PENDING: 'اصلاحیه در جریان',
  CANCELLATION_PENDING: 'درخواست فسخ/انصراف',
  MUTUALLY_CANCELLED: 'اقاله شده',
  TERMINATED: 'فسخ شده',
  DISPUTE_OPEN: 'اختلاف باز',
  RESOLVED: 'اختلاف حل شده',
  SUSPENDED: 'متوقف شده',
  INVALIDATED: 'ابطال شده',
  AWAITING_LEGAL_HOLD: 'تحت توقیف قضایی',
  ARCHIVED: 'بایگانی',
};

export const STATUS_COLORS: Record<ContractStatus, string> = {
  DRAFT: 'gray',
  AWAITING_COUNTERPARTY: 'blue',
  AWAITING_COUNTERPARTY_FIX: 'yellow',
  AWAITING_SIGNATURES: 'orange',
  PARTIALLY_SIGNED: 'orange',
  AWAITING_PAYMENTS: 'yellow',
  COMMISSION_PENDING: 'yellow',
  UNDER_REVIEW: 'blue',
  AWAITING_FIX: 'red',
  AWAITING_TRACKING: 'purple',
  OPS_FOLLOWUP: 'purple',
  WAITING_FOR_THIRD_PARTY: 'purple',
  PENDING_CONDITION: 'purple',
  ACTIVE: 'green',
  COMPLETED: 'gray',
  EXPIRED: 'red',
  RENEWAL_PENDING: 'blue',
  AMENDMENT_PENDING: 'orange',
  CORRECTION_PENDING: 'orange',
  CANCELLATION_PENDING: 'red',
  MUTUALLY_CANCELLED: 'red',
  TERMINATED: 'red',
  DISPUTE_OPEN: 'red',
  RESOLVED: 'green',
  SUSPENDED: 'red',
  INVALIDATED: 'dark',
  AWAITING_LEGAL_HOLD: 'dark',
  ARCHIVED: 'gray',
};

export function canTransition(from: ContractStatus, to: ContractStatus): boolean {
  return CONTRACT_STATE_MACHINE.some((t) => t.from === from && t.to === to);
}

export function getValidTransitions(from: ContractStatus): ContractStatus[] {
  return CONTRACT_STATE_MACHINE.filter((t) => t.from === from).map((t) => t.to);
}

export function getStatusLabel(status: ContractStatus): string {
  return STATUS_LABELS[status] || status;
}

export function getStatusColor(status: ContractStatus): string {
  return STATUS_COLORS[status] || 'gray';
}