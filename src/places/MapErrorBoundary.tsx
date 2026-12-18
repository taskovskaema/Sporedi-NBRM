import { Component, type ReactNode } from 'react';

type MapErrorBoundaryProps = { children: ReactNode; onError: () => void };
type MapErrorBoundaryState = { failed: boolean };

export class MapErrorBoundary extends Component<MapErrorBoundaryProps, MapErrorBoundaryState> {
  state: MapErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): MapErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
