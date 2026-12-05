import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{children: React.ReactNode}, State> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): State {
    return {hasError: true, message: error.message || 'Unexpected display error'};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F2EA] text-[#1C241E] flex items-center justify-center p-6 topo-contour-bg">
          <div className="max-w-md bg-[#FAF8F3] rounded-sm border border-[#1A2E22]/15 p-8 space-y-4">
            <h1 className="font-display text-2xl font-medium text-[#1A2E22]">
              RootTech encountered a temporary display issue
            </h1>
            <p className="text-sm text-[#5A655D] leading-relaxed">
              Your saved farm records remain stored safely on your device.
            </p>
            <p className="text-xs font-mono text-[#9A5E3B]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131]"
            >
              Reload RootTech
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
