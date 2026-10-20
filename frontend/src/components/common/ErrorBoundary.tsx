import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; error?: Error; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white border-4 border-black">
          <div className="w-14 h-14 border-2 border-black bg-black text-white flex items-center justify-center mb-4">
            <AlertTriangle size={24} strokeWidth={1.5} />
          </div>
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#525252] block mb-1">
              [ DISPATCH MALFUNCTION • SECTION INTERRUPTED ]
            </span>
            <h2 className="font-serif font-black text-2xl uppercase tracking-tight text-black">
              Render Fault Incurred
            </h2>
            <p className="font-mono text-xs text-black mt-3 max-w-md bg-[#F5F5F5] border-2 border-black p-3">
              {this.state.error?.message ?? 'Unknown component exception'}
            </p>
          </div>
          <button
            type="button"
            className="btn-primary mt-6"
            onClick={() => this.setState({ hasError: false })}
          >
            Acknowledge & Recover
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
