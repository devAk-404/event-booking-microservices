import { AlertTriangle } from 'lucide-react';
import type { ApiErrorPayload } from '../../types';
import { Button } from './Button';

export function ErrorState({
  title = 'Something went wrong',
  message,
  error,
  onRetry,
}: {
  title?: string;
  message?: string;
  error?: unknown;
  onRetry?: () => void;
}) {
  const apiError = error as ApiErrorPayload | undefined;
  const displayMessage =
    message ?? apiError?.message ?? 'The request could not be completed.';

  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-rose-900 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 size-5" />
          <div>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm opacity-80">{displayMessage}</p>
            {apiError?.correlationId ? (
              <p className="mt-1 text-xs opacity-70">
                Correlation ID: {apiError.correlationId}
              </p>
            ) : null}
          </div>
        </div>
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        ) : null}
      </div>
    </div>
  );
}
