import { Badge } from './Badge';

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === 'PUBLISHED' || status === 'CONFIRMED' || status === 'SENT'
      ? 'green'
      : status === 'RESERVED' ||
          status === 'REQUESTED' ||
          status === 'PENDING' ||
          status === 'DRAFT'
        ? 'yellow'
        : status === 'BOOKED' || status === 'CANCELLED' || status === 'FAILED'
          ? 'red'
          : 'slate';

  return <Badge tone={tone}>{status}</Badge>;
}
