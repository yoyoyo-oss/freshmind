'use client';
import { Component, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error) { console.error('[FreshMind] UI error', error); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto mt-16 max-w-md rounded-card border border-line bg-white p-8 text-center shadow-soft">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-soft text-2xl">🥀</div>
        <h2 className="text-xl font-semibold">Something went wrong</h2>
        <p className="mt-2 text-sm text-muted">{this.state.error.message || 'An unexpected error occurred.'} Your data is safe.</p>
        <button onClick={() => this.setState({ error: null })} className="focus-ring mt-6 inline-flex h-11 items-center gap-2 rounded-btn bg-brand px-5 text-sm font-medium text-white hover:bg-brand-dark"><RotateCcw className="h-4 w-4" />Try again</button>
      </div>
    );
  }
}
