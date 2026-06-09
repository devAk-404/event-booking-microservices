export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-5 h-8 w-20 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
