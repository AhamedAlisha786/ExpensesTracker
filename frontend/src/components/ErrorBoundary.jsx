import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error("App error:", error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="auth-shell">
          <div className="glass auth-card">
            <h1 className="auth-title">Something went wrong</h1>
            <p className="auth-sub">{this.state.error.message}</p>
            <button className="btn btn-primary mt-16" onClick={() => location.reload()}>
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
