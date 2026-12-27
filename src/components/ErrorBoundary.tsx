import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado na aplicação.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060c1a] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0b1529] rounded-2xl border border-sky-400/20 shadow-2xl p-6 text-center space-y-4">
            <h1 className="font-display text-2xl font-extrabold text-white">
              Ops! Algo deu errado
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Não foi possível concluir a ação no momento. Recarregue a página para continuar jogando.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-extrabold transition-colors"
            >
              Recarregar Arremesso -W
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
