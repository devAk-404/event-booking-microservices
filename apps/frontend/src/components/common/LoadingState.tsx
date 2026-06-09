export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="grid min-h-48 place-items-center rounded-lg border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <span className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
        {label}
      </div>
    </div>
  );
}
