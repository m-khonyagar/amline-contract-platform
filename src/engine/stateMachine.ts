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
  { from: 'AWAITING_FIX', to: 'UNDER_REVIEW', trigger: 'FIX_SUBMITTED' },
  { from: 'AWAITING_FIX', to: 'TERMINATED', trigger: 'NO_FIX', guard: '7d' },
  { from: 'AWAITING_TRACKING', to: 'OPS_FOLLOWUP', trigger: 'PROVIDER_ERROR' },
  { from: 'AWAITING_TRACKING', to: 'ACTIVE', trigger: 'TRACKING_COMPLETE' },
  { from: 'OPS_FOLLOWUP', to: 'ACTIVE', trigger: 'RESOLVED' },
  { from: 'OPS_FOLLOWUP', to: 'TERMINATED', trigger: 'UNRESOLVED', guard: '14d' },
  { from: 'ACTIVE', to: 'COMPLETED', trigger: 'CONTRACT_ENDED' },
  { from: 'ACTIVE', to: 'RENEWAL_PENDING', trigger: 'RENEWAL_REQUESTED' },
  { from: 'ACTIVE', to: 'AMENDMENT_PENDING', trigger: 'AMENDMENT_REQUESTED' },
  { from: 'ACTIVE', to: 'CORRECTION_PENDING', trigger: 'CORRECTION_REQUESTED' },
  { from: 'ACTIVE', to: 'CANCELLATION_PENDING', trigger: 'CANCELLATION_REQUESTED' },
  { from: 'ACTIVE', to: 'DISPUTE_OPEN', trigger: 'DISPUTE_SUBMITTED' },
  { from: 'RENEWAL_PENDING', to: 'ACTIVE', trigger: 'RENEWAL_COMPLETE' },
  { from: 'RENEWAL_PENDING', to: 'EXPIRED', trigger: 'NO_RENEWAL' },
  { from: 'AMENDMENT_PENDING', to: 'ACTIVE', trigger: 'AMENDMENT_COMPLETE' },
  { from: 'CORRECTION_PENDING', to: 'ACTIVE', trigger: 'CORRECTION_COMPLETE' },
  { from: 'CANCELLATION_PENDING', to: 'MUTUALLY_CANCELLED', trigger: 'MUTUAL_CANCELLATION' },
  { from: 'CANCELLATION_PENDING', to: 'TERMINATED', trigger: 'UNILATERAL_TERMINATION' },
  { from: 'DISPUTE_OPEN', to: 'RESOLVED', trigger: 'RESOLVED' },
  { from: 'DISPUTE_OPEN', to: 'SUSPENDED', trigger: 'JUDICIAL_FREEZE' },
  { from: 'DISPUTE_OPEN', to: 'TERMINATED', trigger: 'TERMINATED' },
  { from: 'SUSPENDED', to: 'INVALIDATED', trigger: 'INVALIDATION_FINAL' },
  { from: 'COMPLETED', to: 'ARCHIVED', trigger: 'ARCHIVE' },
  { from: 'EXPIRED', to: 'RENEWAL_PENDING', trigger: 'RENEWAL_REQUESTED' },
];

export const STATUS_DISPLAY_MAP: Record<ContractStatus, { label: string; color: string }> = {
  DRAFT: { label: 'پیش‌نویس', color: 'gray' },
  AWAITING_COUNTERPARTY: { label: 'در انتظار تأیید طرف مقابل', color: 'blue' },
  AWAITING_COUNTERPARTY_FIX: { label: 'درخواست اصلاح از طرف مقابل', color: 'yellow' },
  AWAITING_SIGNATURES: { label: 'منتظر امضا', color: 'orange' },
  PARTIALLY_SIGNED: { label: 'بخشی امضا شده', color: 'orange' },
  AWAITING_PAYMENTS: { label: ' منتظر پرداخت', color: 'yellow' },
  COMMISSION_PENDING: { label: 'منتظر کمیسیون', color: 'yellow' },
  UNDER_REVIEW: { label: 'در حال بررسی', color: 'blue' },
  AWAITING_FIX: { label: 'نیاز به رفع نقص', color: 'red' },
  AWAITING_TRACKING: { label: 'در حال صدور رهگیری', color: 'purple' },
  OPS_FOLLOWUP: { label: 'پیگیری توسط املاین', color: 'purple' },
  WAITING_FOR_THIRD_PARTY: { label: 'منتظر تأیید ثالث', color: 'purple' },
  PENDING_CONDITION: { label: 'موعود به شرط', color: 'light-purple' },
  ACTIVE: { label: 'فعال', color: 'green' },
  COMPLETED: { label: 'پایان‌یافته', color: 'gray' },
  EXPIRED: { label: 'منقضی شده', color: 'red' },
  RENEWAL_PENDING: { label: 'تمدید در جریان', color: 'blue' },
  AMENDMENT_PENDING: { label: 'متمم در جریان', color: 'orange' },
  CORRECTION_PENDING: { label: 'اصلاحیه در جریان', color: 'orange' },
  CANCELLATION_PENDING: { label: 'درخواست فسخ/انصراف', color: 'red' },
  MUTUALLY_CANCELLED: { label: 'اقاله شده', color: 'red' },
  TERMINATED: { label: 'فسخ شده', color: 'red' },
  DISPUTE_OPEN: { label: 'اختلاف باز', color: 'dark-red' },
  RESOLVED: { label: 'اختلاف حل شده', color: 'green' },
  SUSPENDED: { label: 'متوقف شده', color: 'red' },
  INVALIDATED: { label: 'ابطال شده', color: 'dark' },
  AWAITING_LEGAL_HOLD: { label: 'تحت توقیف قضایی', color: 'dark' },
  ARCHIVED: { label: 'بایگانی', color: 'gray' },
};

export function getStatusLabel(status: ContractStatus): string {
  return STATUS_DISPLAY_MAP[status]?.label || status;
}

export function getStatusColor(status: ContractStatus): string {
  return STATUS_DISPLAY_MAP[status]?.color || 'gray';
}

export function getStatusBadgeClass(status: ContractStatus): string {
  const color = getStatusColor(status);
  if (color === 'green') return 'status-badge-success';
  if (color === 'yellow' || color === 'orange') return 'status-badge-warning';
  if (color === 'red' || color === 'dark-red' || color === 'dark') return 'status-badge-error';
  return 'status-badge-info';
}

export function canTransition(from: ContractStatus, to: ContractStatus): boolean {
  return CONTRACT_STATE_MACHINE.some((t) => t.from === from && t.to === to);
}

export function getValidTransitions(from: ContractStatus): ContractStatus[] {
  return CONTRACT_STATE_MACHINE.filter((t) => t.from === from).map((t) => t.to);
}