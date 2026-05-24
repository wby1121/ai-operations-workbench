import type { ErrorInfo, ReactNode } from "react";
import { Component } from "react";

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("[OpsPilot]", error, info.componentStack); }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <div className="text-4xl">🍃</div>
          <h3 className="text-sm font-bold text-ink-700">出现了一些问题</h3>
          <p className="text-xs text-ink-500 max-w-xs">{this.state.error?.message ?? "未知错误"}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-2 rounded-full bg-brand-500 px-5 py-2 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-soft">
            重试
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
