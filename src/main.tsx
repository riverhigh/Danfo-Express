import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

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
    const msg = String(error?.message || error || '');
    if (
      msg.includes('MIME type') ||
      msg.includes('dynamically imported module') ||
      msg.includes('Importing a module script failed')
    ) {
      try {
        if (!sessionStorage.getItem('lagos_chunk_reload_once')) {
          sessionStorage.setItem('lagos_chunk_reload_once', '1');
          if (typeof caches !== 'undefined') {
            caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).finally(() => {
              window.location.reload();
            });
          } else {
            window.location.reload();
          }
        }
      } catch {}
    }
  }

  handleManualReload = () => {
    try {
      sessionStorage.removeItem('lagos_chunk_reload_once');
      if (typeof caches !== 'undefined') {
        caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).finally(() => {
          window.location.reload();
        });
        return;
      }
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', background: '#1c1917', color: '#f5f5f4', minHeight: '100vh', fontFamily: 'monospace', overflow: 'auto' }}>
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

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
