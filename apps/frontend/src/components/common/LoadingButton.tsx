import type { ComponentProps, ReactNode } from 'react';

import { Loader2 } from 'lucide-react';
import { Button } from './Button';

interface LoadingButtonProps extends ComponentProps<typeof Button> {
  isLoading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
}

export function LoadingButton({
  isLoading = false,
  loadingText = 'Loading...',
  icon,
  children,
  disabled,
  ...props
}: LoadingButtonProps) {
  return (
    <Button {...props} disabled={disabled || isLoading}>
      {isLoading ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          {loadingText}
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </Button>
  );
}
