// @ts-nocheck
import * as React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<any, any> {
  constructor(props: any) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = 'Terjadi kesalahan yang tidak terduga.';
      
      try {
        // Try to parse Firestore error info if it's a JSON string
        const errorData = JSON.parse(this.state.error?.message || '');
        if (errorData.error) {
          if (errorData.error.includes('permission-denied') || errorData.error.includes('insufficient permissions')) {
            errorMessage = 'Anda tidak memiliki izin untuk melakukan operasi ini. Pastikan Anda sudah login dengan akun yang benar.';
          } else {
            errorMessage = `Kesalahan Firestore: ${errorData.error}`;
          }
        }
      } catch (e) {
        // Not a JSON error, use the raw message if available
        if (this.state.error?.message) {
          errorMessage = this.state.error.message;
        }
      }

      return (
        <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center space-y-6 bg-[#0A0A0A] rounded-3xl border border-white/5">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500">
            <AlertTriangle size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Ups! Terjadi Kesalahan</h2>
            <p className="text-sm text-white/40 max-w-md mx-auto">
              {errorMessage}
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-6 py-3 bg-[#FFD700] text-[#0A0A0A] font-bold rounded-xl hover:scale-105 transition-all"
          >
            <RefreshCw size={18} />
            Muat Ulang Halaman
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
