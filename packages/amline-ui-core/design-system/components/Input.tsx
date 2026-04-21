import type { InputHTMLAttributes } from 'react';
import { cn } from '../utils/cn';
import { typeTokens } from '../tokens/typography';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, className, id, ...rest }: InputProps) {
  const inputId = id ?? rest.name;
  return (
    <div className="w-full space-y-2">
      {label && (
        <label htmlFor={inputId} className={cn(typeTokens.label, 'block text-slate-500 dark:text-slate-400')}>
          {label}
        </label>
      )}
      <input id={inputId} className={cn('input-field', error && 'border-red-300 ring-1 ring-red-200 dark:border-red-800', className)} {...rest} />
      {hint && !error && <p className={cn(typeTokens.caption, 'text-slate-400')}>{hint}</p>}
      {error && <p className={cn(typeTokens.caption, 'font-bold text-red-600 dark:text-red-400')}>{error}</p>}
    </div>
  );
}
