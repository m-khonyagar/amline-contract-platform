import type { ReactNode } from 'react';
import { cn } from '../utils/cn';
import { pageGutter } from '../tokens/spacing';

export function PageLayout({
  children,
  className,
  maxWidth = 'max-w-7xl',
}: {
  children: ReactNode;
  className?: string;
  maxWidth?: string;
}) {
  return (
    <div className={cn('mx-auto w-full flex-1', pageGutter, maxWidth, className)}>
      {children}
    </div>
  );
}
