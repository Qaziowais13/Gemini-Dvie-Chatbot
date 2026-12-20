import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBanner } from '../src/components/common/ErrorBanner';

afterEach(cleanup);

describe('ErrorBanner', () => {
  it('renders safe alert message and invokes Retry and Dismiss callbacks', () => {
    const onRetry = vi.fn();
    const onDismiss = vi.fn();

    render(
      <ErrorBanner
        message="Too many requests. Please retry shortly."
        retryable
        onRetry={onRetry}
        onDismiss={onDismiss}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Too many requests. Please retry shortly.');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss error' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('hides Retry button when error is not retryable', () => {
    render(<ErrorBanner message="Validation failed." retryable={false} onDismiss={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });
});
