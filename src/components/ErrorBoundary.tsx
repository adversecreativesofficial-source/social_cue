import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  fallback?: ReactNode;
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        this.props.fallback ?? (
          <div style={{ padding: '2rem', maxWidth: 600, margin: '4rem auto' }}>
            <h1>Something went wrong.</h1>
            <p style={{ color: '#4a5667' }}>
              {this.state.error.message ||
                'The app hit an unexpected error. Refresh the page to continue.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                marginTop: '1rem',
                padding: '0.5rem 1rem',
                borderRadius: 8,
                border: '1px solid #1e2a38',
                background: '#1e2a38',
                color: '#faf6ee',
                cursor: 'pointer',
              }}
            >
              Reload
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
