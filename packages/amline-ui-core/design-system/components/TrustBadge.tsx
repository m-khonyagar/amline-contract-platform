import { cn } from '../utils/cn';
import { Badge, type BadgeTone } from './Badge';

export type TrustKind = 'identity' | 'payment' | 'signature' | 'legal' | 'tracking';

const labels: Record<TrustKind, { text: string; tone: BadgeTone }> = {
  identity: { text: 'احراز هویت', tone: 'info' },
  payment: { text: 'پرداخت', tone: 'warning' },
  signature: { text: 'امضا', tone: 'primary' },
  legal: { text: 'بررسی حقوقی', tone: 'neutral' },
  tracking: { text: 'کد رهگیری', tone: 'success' },
};

export function TrustBadge({ kind, state = 'pending', className }: { kind: TrustKind; state?: 'ok' | 'pending' | 'fail'; className?: string }) {
  const { text, tone } = labels[kind];
  const suffix = state === 'ok' ? ' · تأیید' : state === 'fail' ? ' · نیاز به اقدام' : ' · در جریان';
  return (
    <span className={cn('inline-flex', className)}>
      <Badge tone={state === 'fail' ? 'error' : state === 'ok' ? 'success' : tone}>
        {text}
        {suffix}
      </Badge>
    </span>
  );
}
