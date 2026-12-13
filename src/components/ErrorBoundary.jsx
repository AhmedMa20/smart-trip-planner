import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error) { console.error('Application error:', error); }
  render() {
    if (this.state.hasError) return <main className="error-screen"><h1>Something went off track.</h1><p>Your locally saved trip data is still in your browser.</p><button className="primary-button" onClick={() => window.location.reload()}>Reload planner</button></main>;
    return this.props.children;
  }
}