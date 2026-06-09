import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface State {
  hasError: boolean;
}

export class ApiErrorBoundary extends Component<
  { children: ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI boundary caught error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="Unable to render this view"
          message="The application recovered from an unexpected UI error."
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }

    return this.props.children;
  }
}
