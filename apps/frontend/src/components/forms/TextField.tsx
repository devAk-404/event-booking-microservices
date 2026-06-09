import type { InputHTMLAttributes } from 'react';
import { cx } from '../../utils/format';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function TextField({
  label,
  error,
  className,
  ...props
}: TextFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </span>
      <input
        className={cx(
          'mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-blue-950',
          className
        )}
        {...props}
      />
      {error ? (
        <span className="mt-1 block text-sm text-rose-600">{error}</span>
      ) : null}
    </label>
  );
}
