import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="auth-shell">
      <div className="glass auth-card not-found">
        <div className="brand-mark nf-mark">L</div>
        <h1 className="auth-title">404</h1>
        <p className="auth-sub">This page wandered off the budget. Let's get you back.</p>
        <Link to="/dashboard" className="btn btn-primary btn-block">
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
