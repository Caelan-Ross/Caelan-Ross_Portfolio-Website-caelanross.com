import { Component, type ErrorInfo, type ReactNode } from "react";
import { SITE } from "../data/site";
import "./error-boundary.css";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error:", error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-fallback container" role="alert">
          <p className="eyebrow eyebrow--accent">Unexpected error</p>
          <h1 className="error-fallback__title">
            Something went <em>wrong.</em>
          </h1>
          <p className="error-fallback__copy">
            This page hit an unexpected error while rendering. Reload the page, return home,
            or email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> directly.
          </p>
          <div className="error-fallback__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={this.handleReload}
            >
              Reload page
            </button>
            <a className="btn btn--ghost" href="/">
              Return home <span className="btn__arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
