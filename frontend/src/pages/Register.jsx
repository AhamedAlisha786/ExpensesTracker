import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiUserPlus } from "react-icons/fi";
import { useUser } from "@/context/UserContext.jsx";
import SocialLogins from "@/components/SocialLogins.jsx";

export default function Register() {
  const { register } = useUser();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email.";
    if (form.password.length < 6) e.password = "Min 6 characters.";
    if (form.password !== form.confirm) e.confirm = "Passwords don't match.";
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    const res = register(form.name.trim(), form.email.trim(), form.password);
    if (!res.ok) return setErrors({ email: res.error || "Failed." });
    nav("/login");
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
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Track expenses, set budgets, and grow your wealth.</p>
        <form className="form-grid" onSubmit={submit}>
          <div className="field">
            <label>Full name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Jane Doe"
            />
            {errors.name && <span className="err">{errors.name}</span>}
          </div>
          <div className="field">
            <label>Email</label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
            {errors.email && <span className="err">{errors.email}</span>}
          </div>
          <div className="form-row">
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {errors.password && <span className="err">{errors.password}</span>}
            </div>
            <div className="field">
              <label>Confirm</label>
              <input
                type="password"
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              />
              {errors.confirm && <span className="err">{errors.confirm}</span>}
            </div>
          </div>
          <button className="btn btn-gold btn-block" type="submit">
            <FiUserPlus /> Create account
          </button>
        </form>
        <SocialLogins />
        <div className="auth-foot">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
