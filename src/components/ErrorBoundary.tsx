import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('HavenNaija ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F9F7] flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#C1C8C2] rounded-[16px] p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#1B4332]">
              Something interrupted this view
            </h1>
            <p className="text-sm text-[#414844] mt-3 leading-relaxed">
              Please reload the page to reconnect cleanly. If this happened while saving or opening admin records, confirm you are signed in with your authorized admin Google account.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-[8px] transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
