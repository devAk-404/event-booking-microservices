export function UtilizationWidget({ value }: { value: number }) {
  const widthClass =
    value >= 90
      ? 'w-11/12'
      : value >= 75
        ? 'w-3/4'
        : value >= 50
          ? 'w-1/2'
          : 'w-1/4';
  const bars = [
    'h-2/5',
    'h-3/5',
    'h-3/4',
    'h-2/3',
    'h-5/6',
    'h-2/3',
    'h-full',
    'h-3/4',
  ];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Seat utilization
        </p>
        <span className="text-sm font-bold text-blue-600 dark:text-blue-300">
          {value}%
        </span>
      </div>
      <div className="mt-4 h-3 rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={`h-3 rounded-full bg-blue-600 dark:bg-blue-400 ${widthClass}`}
        />
      </div>
      <div className="mt-5 grid grid-cols-4 gap-2">
        {bars.map((height, index) => (
          <div
            key={index}
            className="flex h-24 items-end rounded bg-slate-50 px-2 dark:bg-slate-950"
          >
            <div
              className={`w-full rounded-t bg-slate-300 dark:bg-slate-700 ${height}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
