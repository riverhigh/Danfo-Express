import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  title?: string;
  fallbackTitle?: string;
  onRecover?: () => void;
  recoverLabel?: string;
  secondaryLabel?: string;
  onSecondaryRecover?: () => void;
  fullScreen?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Lagos Express ErrorBoundary caught:', error, errorInfo);
  }

  private isStaleModuleError(): boolean {
    const msg = String(this.state.error?.message || '');
    return (
      msg.includes('MIME type') ||
      msg.includes('text/html') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('dynamically imported module') ||
      msg.includes('Loading chunk')
    );
  }

  handleRecover = () => {
    if (this.isStaleModuleError()) {
      try {
        sessionStorage.removeItem('lagos_chunk_reload_once');
      } catch {}
      const hardReload = (window as unknown as { lagosHardResetAndReload?: () => void }).lagosHardResetAndReload;
      if (typeof hardReload === 'function') {
        hardReload();
      } else {
        window.location.reload();
      }
      return;
    }
    this.setState({ hasError: false, error: null });
    if (this.props.onRecover) {
      this.props.onRecover();
    }
  };

  handleSecondaryRecover = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onSecondaryRecover) {
      this.props.onSecondaryRecover();
    }
  };

  render() {
    if (this.state.hasError) {
      const containerClass = this.props.fullScreen
        ? 'min-h-screen w-full bg-stone-950 text-stone-100 flex items-center justify-center p-6 pointer-events-auto'
        : 'fixed inset-0 z-[80] bg-stone-950/95 text-stone-100 flex items-center justify-center p-4 pointer-events-auto';

      return (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className={containerClass}
          style={{ backgroundColor: '#09090b', color: '#f5f5f4' }}
        >
          <div className="max-w-md w-full rounded-2xl border-2 border-amber-500/70 bg-stone-900 p-5 shadow-2xl space-y-3 text-center">
            <div className="text-3xl">🚧</div>
            <h2 className="text-lg font-black text-amber-400">
              {this.props.title || this.props.fallbackTitle || 'Lagos Express hit a pothole'}
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              {this.state.error?.message || 'An unexpected UI error occurred inside this venue.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={this.handleRecover}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm cursor-pointer transition"
              >
                {this.props.recoverLabel || (this.props.onRecover ? '🚪 Return Safely' : '🔄 Retry View')}
              </button>
              {this.props.onSecondaryRecover && (
                <button
                  type="button"
                  onClick={this.handleSecondaryRecover}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-sm cursor-pointer transition border border-stone-700"
                >
                  {this.props.secondaryLabel || 'Leave Venue'}
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
