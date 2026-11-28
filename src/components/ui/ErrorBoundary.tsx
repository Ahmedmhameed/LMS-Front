import i18n from '../../i18n';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { Panel } from './Panel';
import { Button } from './Button';
import { reportError } from '../../lib/apiError';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  scope?: 'global' | 'feature' | 'widget';
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    reportError(error, {
      componentStack: errorInfo.componentStack,
      scope: this.props.scope ?? 'global',
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { scope = 'global', fallbackTitle, fallbackMessage } = this.props;

    if (scope === 'widget') {
      return (
        <div className="p-4 rounded-[8px] bg-danger-500/10 border border-danger-500/20 text-danger-300 text-xs font-mono flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-danger-400 shrink-0" />
            <span>{fallbackMessage || i18n.t("shared.widgetFailure")}</span>
          </div>
          <button
            onClick={this.handleReset}
            className="px-2 py-1 rounded bg-danger-500/20 hover:bg-danger-500/30 text-danger-200 transition-colors"
          >
            {i18n.t("shared.retry")}
          </button>
        </div>
      );
    }

    if (scope === 'feature') {
      return (
        <Panel variant="bordered" className="p-6 bg-surface-elevated border-border space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-danger-500/10 border border-danger-500/20 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-danger-400" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-text">
                {fallbackTitle || i18n.t("shared.featureFailureTitle")}
              </h4>
              <p className="text-xs font-mono text-muted mt-0.5">
                {fallbackMessage || i18n.t("shared.featureFailure")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <Button variant="outline" size="sm" onClick={this.handleReset}>
              <RefreshCw className="w-3.5 h-3.5 me-1" />
              {i18n.t("ui.tryAgain")}
            </Button>
          </div>
        </Panel>
      );
    }

    // Global application fallback
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 font-sans">
        <Panel variant="bordered" className="max-w-md w-full p-8 bg-surface-elevated border-border space-y-6 text-center">
          <div className="w-12 h-12 rounded-full bg-danger-500/10 border border-danger-500/20 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6 text-danger-400" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-display font-bold text-text">
              {fallbackTitle || i18n.t("shared.globalFailureTitle")}
            </h2>
            <p className="text-xs font-mono text-muted leading-relaxed">
              {fallbackMessage || i18n.t("shared.globalFailure")}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-4 border-t border-border">
            <Button variant="outline" size="sm" onClick={this.handleReset}>
              <RefreshCw className="w-3.5 h-3.5 me-1" />
              {i18n.t("ui.tryAgain")}
            </Button>
            <Button variant="primary" size="sm" onClick={this.handleReload}>
              <Home className="w-3.5 h-3.5 me-1" />
              {i18n.t("shared.reload")}
            </Button>
          </div>
        </Panel>
      </div>
    );
  }
}
