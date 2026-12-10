import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

function forceCacheBustedReload(): void {
  const tasks: Promise<unknown>[] = [];
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      tasks.push(
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister().catch(() => false))))
          .catch(() => {})
      );
    }
    if (typeof caches !== 'undefined') {
      tasks.push(
        caches
          .keys()
          .then((keys) => Promise.all(keys.map((k) => caches.delete(k).catch(() => false))))
          .catch(() => {})
      );
    }
  } catch {}

  Promise.all(tasks).finally(() => {
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('_reload', String(Date.now()));
      window.location.replace(nextUrl.toString());
    } catch {
      window.location.reload();
    }
  });
}

// Clean up temporary cache-buster param after successful boot
try {
  const curUrl = new URL(window.location.href);
  if (curUrl.searchParams.has('_reload')) {
    curUrl.searchParams.delete('_reload');
    window.history.replaceState(null, '', curUrl.toString());
  }
} catch {}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorInfo });
    console.error('React Error Boundary caught:', error, errorInfo);
  }

  handleManualReload = () => {
    try {
      sessionStorage.removeItem('lagos_chunk_reload_once');
    } catch {}
    forceCacheBustedReload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', background: '#09090b', color: '#f5f5f4', minHeight: '100vh', fontFamily: 'monospace', overflow: 'auto' }}>
          <h2 style={{ color: '#facc15' }}>Lagos Express encountered an error</h2>
          <button
            type="button"
            onClick={this.handleManualReload}
            style={{ marginTop: '12px', padding: '8px 16px', background: '#facc15', color: '#0c0a09', fontWeight: 700, border: 'none', borderRadius: '8px', cursor: 'pointer' }}
          >
            Reload Game
          </button>
          <details style={{ whiteSpace: 'pre-wrap', marginTop: '12px' }}>
            <summary style={{ cursor: 'pointer' }}>{this.state.error?.toString()}</summary>
            <br />
            {this.state.errorInfo?.componentStack}
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

const BootWatchdogConfirm: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  React.useEffect(() => {
    let rafId = 0;
    const markBooted = () => {
      const w = window as unknown as {
        __lagosBooted?: boolean;
        __lagosBootWatchdog?: ReturnType<typeof setTimeout>;
      };
      w.__lagosBooted = true;
      if (w.__lagosBootWatchdog) {
        clearTimeout(w.__lagosBootWatchdog);
      }
    };
    if (typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(markBooted);
      return () => window.cancelAnimationFrame(rafId);
    }
    markBooted();
  }, []);

  return <>{children}</>;
};

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <ErrorBoundary>
      <BootWatchdogConfirm>
        <App />
      </BootWatchdogConfirm>
    </ErrorBoundary>
  );
}

