import type { Seat } from '../../types';
import { cx } from '../../utils/format';

const seatClass = {
  AVAILABLE:
    'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  RESERVED:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300',
  BOOKED:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300',
};

export function SeatGrid({
  seats,
  selectedSeatId,
  readOnly,
  onSelect,
}: {
  seats: Seat[];
  selectedSeatId?: string;
  readOnly?: boolean;
  onSelect?: (seat: Seat) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
        {seats.map((seat) => {
          const selectable =
            !readOnly &&
            (seat.status === 'AVAILABLE' ||
              (seat.bookedByCurrentUser && seat.status === 'RESERVED'));
          return (
            <button
              key={seat.id}
              type="button"
              disabled={!selectable}
              onClick={() => onSelect?.(seat)}
              className={cx(
                'aspect-square rounded-lg border text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed',
                seatClass[seat.status],
                selectedSeatId === seat.id &&
                  'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-950'
              )}
            >
              {seat.seatNumber}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded bg-emerald-500" /> Available
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded bg-amber-400" /> Reserved
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded bg-rose-500" /> Booked
        </span>
      </div>
    </div>
  );
}
