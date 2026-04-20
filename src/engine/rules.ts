export interface Rule {
  id: string;
  description: string;
  defaultValue: string | number | boolean;
  type: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'DURATION';
}

export const RULE_CATALOG: Rule[] = [
  { id: 'RULE_INVITE_TTL', description: 'مهلت پاسخ دعوت', defaultValue: '72h', type: 'DURATION' },
  { id: 'RULE_SIGNATURE_TTL', description: 'مهلت امضا', defaultValue: '7d', type: 'DURATION' },
  { id: 'RULE_PAYMENT_TTL', description: 'مهلت پرداخت', defaultValue: '5d', type: 'DURATION' },
  { id: 'RULE_FIX_TTL', description: 'مهلت رفع نقص', defaultValue: '7d', type: 'DURATION' },
  { id: 'RULE_MAX_AMENDMENTS', description: 'حداکثر اصلاح دعوت', defaultValue: 3, type: 'NUMBER' },
  { id: 'RULE_OTP_ATTEMPTS', description: 'حداکثر تلاش OTP', defaultValue: 3, type: 'NUMBER' },
  { id: 'RULE_OTP_LOCKOUT', description: 'قفل OTP', defaultValue: '15m', type: 'DURATION' },
  { id: 'RULE_ASSISTED_SIGNING_MAX_AMOUNT', description: 'سقف assisted بدون تأیید اضافه', defaultValue: 500000000, type: 'NUMBER' },
  { id: 'RULE_COMMISSION_VAT', description: 'VAT کمیسیون', defaultValue: 9, type: 'NUMBER' },
  { id: 'RULE_AUTO_CANCEL_AFTER_EXPIRY', description: 'لغو خودکار پس از انقضا', defaultValue: true, type: 'BOOLEAN' },
  { id: 'RULE_DISPUTE_SLA_HIGH', description: 'SLA اختلاف High', defaultValue: '72h', type: 'DURATION' },
  { id: 'RULE_MAX_LEAD_PER_ADVISOR', description: 'حداکثر لید فعال مشاور', defaultValue: 5, type: 'NUMBER' },
  { id: 'RULE_MAX_LEAD_PER_USER', description: 'حداکثر لید فعال کاربر', defaultValue: 3, type: 'NUMBER' },
  { id: 'RULE_LEAD_AUTO_LOST_DAYS', description: 'اتوماتیک لرد پس از روزهای inactivity', defaultValue: 30, type: 'NUMBER' },
  { id: 'RULE_SUPPORT_SLA_GENERAL', description: 'SLA پشتیبانی عمومی', defaultValue: '24h', type: 'DURATION' },
  { id: 'RULE_SUPPORT_SLA_FINANCIAL', description: 'SLA پشتیبانی مالی', defaultValue: '12h', type: 'DURATION' },
  { id: 'RULE_SUPPORT_SLA_LEGAL', description: 'SLA پشتیبانی حقوقی', defaultValue: '8h', type: 'DURATION' },
];

export const RULES = Object.fromEntries(
  RULE_CATALOG.map((rule) => [rule.id, rule.defaultValue])
) as Record<string, string | number | boolean>;

export function getRule(ruleId: string): string | number | boolean | undefined {
  return RULES[ruleId];
}

export function parseDuration(value: string): number {
  const match = value.match(/^(\d+)(h|m|d)$/);
  if (!match) return 0;
  const num = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 'h': return num * 60 * 60 * 1000;
    case 'm': return num * 60 * 1000;
    case 'd': return num * 24 * 60 * 60 * 1000;
    default: return 0;
  }
}