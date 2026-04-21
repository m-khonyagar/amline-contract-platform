import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '../utils/cn';
import { typeTokens } from '../tokens/typography';
import { Card } from './Card';

export interface ContractCardProps {
  href: string;
  title: string;
  typeLabel: string;
  partiesSummary: string;
  statusSlot: ReactNode;
  nextAction: string;
  amountLabel?: string;
}

export function ContractCard({
  href,
  title,
  typeLabel,
  partiesSummary,
  statusSlot,
  nextAction,
  amountLabel,
}: ContractCardProps) {
  return (
    <Link href={href} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 rounded-[1.25rem]">
      <Card className="transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/25 group-hover:shadow-lg" padding>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 space-y-2">
            <p className={typeTokens.caption}>{typeLabel}</p>
            <h3 className="truncate text-lg font-black text-slate-900 dark:text-white">{title}</h3>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 line-clamp-2">{partiesSummary}</p>
            <p className="text-xs font-bold text-primary">
              اقدام بعدی: <span className="font-medium text-slate-600 dark:text-slate-300">{nextAction}</span>
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
            {statusSlot}
            {amountLabel && (
              <p className={cn(typeTokens.numeric, 'text-lg font-black text-slate-800 dark:text-slate-100')}>{amountLabel}</p>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
