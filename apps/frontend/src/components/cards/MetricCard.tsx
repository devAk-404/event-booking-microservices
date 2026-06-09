import type { LucideIcon } from 'lucide-react';

export function MetricCard({
  label,
  value,
  trend,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  trend?: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-3 text-3xl font-bold text-slate-950 dark:text-white">
            {value}
          </p>
        </div>
        <div className="rounded-lg bg-slate-100 p-3 text-blue-600 dark:bg-slate-800 dark:text-blue-300">
          <Icon className="size-5" />
        </div>
      </div>
      {trend ? (
        <p className="mt-4 text-sm text-emerald-600 dark:text-emerald-400">
          {trend}
        </p>
      ) : null}
    </div>
  );
}
