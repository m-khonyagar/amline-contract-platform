import { cn } from '../utils/cn';
import type { UxContractStatus } from '../status/uxStatus';
import { UX_STATUS_MAP } from '../status/uxStatus';

const toneClass: Record<string, string> = {
  neutral: 'status-badge-info',
  info: 'status-badge-info',
  warning: 'status-badge-warning',
  success: 'status-badge-success',
  error: 'status-badge-error',
};

export function StatusBadge({ status, className }: { status: UxContractStatus; className?: string }) {
  const meta = UX_STATUS_MAP[status];
  return (
    <span className={cn('status-badge px-3 py-1 text-[10px] font-black', toneClass[meta.tone], className)} title={meta.nextAction}>
      {meta.label}
    </span>
  );
}
