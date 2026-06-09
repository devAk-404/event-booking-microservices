import { EmptyState } from '../common/EmptyState';

interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
}: {
  columns: Column<T>[];
  data: T[];
  getRowId?: (row: T, index: number) => string;
}) {
  if (!data.length) return <EmptyState />;
  const rowId = (row: T, index: number) =>
    getRowId?.(row, index) ??
    String(
      (row as { id?: string; _id?: string }).id ??
        (row as { _id?: string })._id ??
        index
    );
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-950">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-normal text-slate-500 dark:text-slate-400"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.map((row, index) => (
              <tr key={rowId(row, index)}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-4 py-4 text-sm text-slate-700 dark:text-slate-200"
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
        {data.map((row, index) => (
          <div key={rowId(row, index)} className="space-y-3 p-4">
            {columns.map((column) => (
              <div
                key={column.key}
                className="flex items-start justify-between gap-4"
              >
                <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                  {column.header}
                </span>
                <span className="text-right text-sm text-slate-800 dark:text-slate-100">
                  {column.render(row)}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
