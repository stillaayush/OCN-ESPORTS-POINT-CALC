'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class LeaderboardErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Leaderboard boundary caught an error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-red-700 bg-red-950/40 p-5 text-center">
          <p className="text-sm font-black uppercase tracking-[0.16em] text-red-300">Leaderboard Recovering</p>
          <p className="mt-2 text-sm text-zinc-200">
            A module failed, but the stream UI is still alive. Refresh this panel to continue.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
