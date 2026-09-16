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
        <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-[#F9F9F7] border border-[#111111]">
          <div className="w-12 h-12 border border-[#CC0000] flex items-center justify-center text-[#CC0000] mb-3">
            <AlertTriangle size={24} />
          </div>
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CC0000] block mb-1">
              DISPATCH MALFUNCTION • SECTION INTERRUPTED
            </span>
            <h2 className="font-serif font-black text-xl text-[#111111]">Render Fault Incurred</h2>
            <p className="font-mono text-xs text-[#525252] mt-2 max-w-md bg-white border border-[#E5E5E0] p-2">
              {this.state.error?.message ?? 'Unknown component exception'}
            </p>
          </div>
          <button
            type="button"
            className="mt-4 px-4 py-2 border border-[#111111] bg-[#111111] text-[#F9F9F7] hover:bg-white hover:text-[#111111] text-xs font-mono font-bold uppercase tracking-widest transition-all"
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
