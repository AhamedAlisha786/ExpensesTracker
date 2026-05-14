import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiLock } from "react-icons/fi";
import { useUser } from "@/context/UserContext.jsx";
import SocialLogins from "@/components/SocialLogins.jsx";

export default function Login() {
  const { login } = useUser();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    setErr("");
    if (!email || !password) return setErr("Please fill in all fields.");
    const res = login(email.trim(), password);
    if (!res.ok) return setErr(res.error || "Login failed.");
    nav("/dashboard");
  };

  return (
    <div className="auth-shell">
      <div className="glass auth-card">
        <div className="auth-brand">
          <div className="brand-mark">L</div>
          <div>
            <div className="brand-name">Lumen</div>
            <div className="brand-tag">Wealth tracker</div>
          </div>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in to continue tracking your finances.</p>
        <form className="form-grid" onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="remember-row">
            <label>
              <input type="checkbox" defaultChecked /> Remember me
            </label>
            <a className="forgot-link" href="#">Forgot password?</a>
          </div>
          {err && <div className="form-error">{err}</div>}
          <button className="btn btn-primary btn-block" type="submit">
            <FiLock /> Sign in
          </button>
        </form>
        <SocialLogins />
        <div className="auth-foot">
          New here? <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
