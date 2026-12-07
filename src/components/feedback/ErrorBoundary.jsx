import { Component } from "react";
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="container-page section">
        <h1 className="text-4xl">Something interrupted this page.</h1>
        <p className="my-6">
          Please reload to try again. Your account remains on the server.
        </p>
        <button
          className="btn-primary"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
