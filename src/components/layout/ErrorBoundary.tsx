import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center p-8 bg-arcade-bg text-center">
          <div className="w-24 h-24 mb-6 text-arcade-red animate-bounce">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-display font-bold text-white mb-4">Something crashed.</h1>
          <p className="text-white/60 mb-8 max-w-md">The game encountered an unexpected error. Reload to try again?</p>
          
          <div className="flex gap-4">
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-arcade-red text-white font-display font-medium rounded-xl glow-red hover:scale-105 transition-all"
            >
              Reload System
            </button>
            <button
              onClick={() => window.history.back()}
              className="px-8 py-3 bg-arcade-surface border border-arcade-border text-white/70 font-display font-medium rounded-xl hover:text-white transition-all"
            >
              Exit Game
            </button>
          </div>

          {import.meta.env.DEV && (
            <div className="mt-12 p-6 bg-black/50 rounded-xl border border-arcade-border max-w-2xl text-left overflow-auto">
              <p className="text-arcade-red font-mono text-sm mb-2">{this.state.error?.toString()}</p>
              <pre className="text-white/40 font-mono text-[10px] leading-tight">
                {this.state.error?.stack}
              </pre>
            </div>
          )}
        </div>
      )
    }

    return this.children
  }
}
