export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="grid animate-pulse grid-cols-4 gap-4 border-b border-slate-100 p-4 last:border-b-0 dark:border-slate-800"
        >
          <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}
