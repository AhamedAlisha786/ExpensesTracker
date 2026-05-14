import { useMemo, useState } from "react";
import {
  FiUsers, FiTrash2, FiShield, FiUser, FiKey, FiDollarSign,
  FiActivity, FiDatabase, FiSearch, FiDownload, FiAlertTriangle,
  FiTrendingUp, FiTrendingDown, FiCheckCircle,
} from "react-icons/fi";
import { KEYS, LS, encodePassword, fmtMoney } from "@/lib/storage.js";
import { useUser } from "@/context/UserContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import Modal from "@/components/Modal.jsx";

const TABS = [
  { id: "overview",     label: "Overview",     icon: FiActivity },
  { id: "users",        label: "Users",        icon: FiUsers },
  { id: "transactions", label: "Transactions", icon: FiDollarSign },
  { id: "data",         label: "Data",         icon: FiDatabase },
];

const initialsOf = (name = "U") =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export default function Admin() {
  const { user: me } = useUser();
  const { push } = useToast();
  const [tab, setTab] = useState("overview");
  const [tick, setTick] = useState(0);
  const [userQ, setUserQ] = useState("");
  const [txQ, setTxQ] = useState("");
  const refresh = () => setTick((t) => t + 1);

  const [resetUser, setResetUser] = useState(null);
  const [newPwd, setNewPwd] = useState("");

  const users = useMemo(() => LS.get(KEYS.users, []), [tick]);

  const allTx = useMemo(() => {
    const out = [];
    users.forEach((u) => {
      const list = LS.get(KEYS.tx(u.email), []);
      list.forEach((t) => out.push({ ...t, userEmail: u.email, userName: u.name }));
    });
    return out.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [users, tick]);

  const stats = useMemo(() => {
    const totalIncome = allTx.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount || 0), 0);
    const totalExpense = allTx.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount || 0), 0);
    const admins = users.filter((u) => u.role === "admin").length;
    const net = totalIncome - totalExpense;
    return { totalIncome, totalExpense, admins, net };
  }, [allTx, users]);

  const filteredUsers = useMemo(() => {
    const q = userQ.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.role].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [users, userQ]);

  const filteredTx = useMemo(() => {
    const q = txQ.trim().toLowerCase();
    if (!q) return allTx;
    return allTx.filter((t) =>
      [t.userName, t.userEmail, t.category, t.note, t.type]
        .filter(Boolean).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [allTx, txQ]);

  const deleteUser = (email) => {
    if (email === me.email) return push("danger", "You cannot delete your own account.");
    if (!confirm(`Delete user ${email}? This removes all their data.`)) return;
    LS.set(KEYS.users, users.filter((u) => u.email !== email));
    [KEYS.tx, KEYS.budget, KEYS.settings, KEYS.notif].forEach((fn) => LS.remove(fn(email)));
    push("success", `Deleted ${email}`);
    refresh();
  };

  const toggleRole = (email) => {
    const next = users.map((u) =>
      u.email === email ? { ...u, role: u.role === "admin" ? "user" : "admin" } : u
    );
    LS.set(KEYS.users, next);
    push("info", "Role updated.");
    refresh();
  };

  const submitReset = () => {
    if (newPwd.length < 6) return push("danger", "Password must be 6+ characters.");
    const next = users.map((u) =>
      u.email === resetUser.email ? { ...u, password: encodePassword(newPwd) } : u
    );
    LS.set(KEYS.users, next);
    push("success", `Password reset for ${resetUser.email}`);
    setResetUser(null);
    setNewPwd("");
    refresh();
  };

  const deleteTx = (userEmail, id) => {
    if (!confirm("Delete this transaction?")) return;
    const list = LS.get(KEYS.tx(userEmail), []);
    LS.set(KEYS.tx(userEmail), list.filter((t) => t.id !== id));
    push("success", "Transaction deleted.");
    refresh();
  };

  const exportAll = () => {
    const dump = {};
    Object.keys(localStorage).forEach((k) => (dump[k] = localStorage.getItem(k)));
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `lumen-admin-export-${Date.now()}.json`;
    a.click();
    push("success", "Export downloaded.");
  };

  const wipeAll = () => {
    if (!confirm("⚠️ Wipe ALL app data (users, transactions, budgets)? This cannot be undone.")) return;
    Object.keys(localStorage).filter((k) => k.startsWith("et_")).forEach((k) => localStorage.removeItem(k));
    push("danger", "All data wiped. Reloading...");
    setTimeout(() => (window.location.href = "/login"), 800);
  };

  return (
    <div className="page admin-page">
      {/* HERO */}
      <div className="admin-hero glass">
        <div className="admin-hero-left">
          <div className="admin-hero-badge">
            <FiShield />
            <span>Admin Console</span>
          </div>
          <h1 className="admin-hero-title">Control center</h1>
          <p className="admin-hero-sub">
            Welcome back, <strong>{me?.name}</strong>. Manage users, audit transactions
            and maintain the global app data — all from one place.
          </p>
          <div className="admin-hero-meta">
            <span className="dot ok" /> System healthy
            <span className="sep">·</span>
            {users.length} users
            <span className="sep">·</span>
            {allTx.length} records
          </div>
        </div>
        <div className="admin-hero-right">
          <div className="admin-kpi">
            <div className="admin-kpi-label">Net balance</div>
            <div className={`admin-kpi-value ${stats.net >= 0 ? "ok" : "bad"}`}>
              {stats.net >= 0 ? "+" : "-"}{fmtMoney(stats.net)}
            </div>
            <div className="admin-kpi-foot">across all accounts</div>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="admin-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`admin-tab ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <t.icon /> <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <>
          <div className="admin-grid-4">
            <KpiTile icon={FiUsers}        tone="cyan"  label="Total users"   value={users.length} foot={`${stats.admins} admin${stats.admins===1?"":"s"}`} />
            <KpiTile icon={FiActivity}     tone="violet" label="Transactions"  value={allTx.length} foot="across all users" />
            <KpiTile icon={FiTrendingUp}   tone="ok"    label="Total income"  value={fmtMoney(stats.totalIncome)} foot="combined" />
            <KpiTile icon={FiTrendingDown} tone="gold"  label="Total expense" value={fmtMoney(stats.totalExpense)} foot="combined" />
          </div>

          <div className="admin-split">
            <div className="glass admin-panel">
              <div className="panel-head">
                <h3>Recent activity</h3>
                <span className="muted">Latest 6 transactions</span>
              </div>
              <ul className="activity-list">
                {allTx.slice(0, 6).map((t) => (
                  <li key={t.id}>
                    <div className={`act-icon ${t.type}`}>
                      {t.type === "income" ? <FiTrendingUp /> : <FiTrendingDown />}
                    </div>
                    <div className="act-main">
                      <div className="act-title">{t.category} <span className="muted">· {t.userName}</span></div>
                      <div className="act-sub">{new Date(t.date).toLocaleDateString()} {t.note ? `· ${t.note}` : ""}</div>
                    </div>
                    <div className={`act-amt ${t.type === "income" ? "cyan" : "gold"}`}>
                      {t.type === "expense" ? "-" : "+"}{fmtMoney(t.amount)}
                    </div>
                  </li>
                ))}
                {allTx.length === 0 && <li className="muted ta-center" style={{justifyContent:"center"}}>No activity yet.</li>}
              </ul>
            </div>

            <div className="glass admin-panel">
              <div className="panel-head">
                <h3>Top users</h3>
                <span className="muted">By transaction volume</span>
              </div>
              <ul className="topuser-list">
                {[...users]
                  .map((u) => ({ ...u, count: LS.get(KEYS.tx(u.email), []).length }))
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 6)
                  .map((u) => (
                    <li key={u.email}>
                      <div className="avatar">{initialsOf(u.name)}</div>
                      <div className="tu-main">
                        <div className="tu-name">{u.name} {u.role === "admin" && <span className="role-pill admin sm">admin</span>}</div>
                        <div className="tu-email">{u.email}</div>
                      </div>
                      <div className="tu-count">{u.count}</div>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </>
      )}

      {/* USERS */}
      {tab === "users" && (
        <div className="glass admin-panel">
          <div className="panel-head">
            <h3>Users <span className="count-pill">{filteredUsers.length}</span></h3>
            <div className="search-box">
              <FiSearch />
              <input
                placeholder="Search users by name, email or role…"
                value={userQ}
                onChange={(e) => setUserQ(e.target.value)}
              />
            </div>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Transactions</th>
                  <th className="ta-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 && (
                  <tr><td colSpan="5" className="ta-center muted">No users match your search.</td></tr>
                )}
                {filteredUsers.map((u) => {
                  const txCount = LS.get(KEYS.tx(u.email), []).length;
                  const isMe = u.email === me.email;
                  return (
                    <tr key={u.email}>
                      <td>
                        <div className="cell-user">
                          <div className="avatar">{initialsOf(u.name)}</div>
                          <div>
                            <div className="nm">{u.name} {isMe && <span className="me-tag">you</span>}</div>
                            <div className="em">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`role-pill ${u.role === "admin" ? "admin" : ""}`}>
                          {u.role || "user"}
                        </span>
                      </td>
                      <td className="muted">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                      <td>{txCount}</td>
                      <td className="ta-right">
                        <button className="icon-btn sm" title="Reset password" onClick={() => setResetUser(u)}>
                          <FiKey />
                        </button>
                        <button className="icon-btn sm" title="Toggle admin role"
                          onClick={() => toggleRole(u.email)} disabled={isMe}>
                          {u.role === "admin" ? <FiUser /> : <FiShield />}
                        </button>
                        <button className="icon-btn sm danger" title="Delete user"
                          onClick={() => deleteUser(u.email)} disabled={isMe}>
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TRANSACTIONS */}
      {tab === "transactions" && (
        <div className="glass admin-panel">
          <div className="panel-head">
            <h3>Transactions <span className="count-pill">{filteredTx.length}</span></h3>
            <div className="search-box">
              <FiSearch />
              <input
                placeholder="Search by user, category, note…"
                value={txQ}
                onChange={(e) => setTxQ(e.target.value)}
              />
            </div>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>User</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Note</th>
                  <th className="ta-right">Amount</th>
                  <th className="ta-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTx.length === 0 && (
                  <tr><td colSpan="7" className="ta-center muted">No transactions found.</td></tr>
                )}
                {filteredTx.map((t) => (
                  <tr key={t.id}>
                    <td className="muted">{new Date(t.date).toLocaleDateString()}</td>
                    <td>
                      <div className="cell-user">
                        <div className="avatar sm">{initialsOf(t.userName)}</div>
                        <div>
                          <div className="nm">{t.userName}</div>
                          <div className="em">{t.userEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`type-pill ${t.type}`}>{t.type}</span></td>
                    <td>{t.category}</td>
                    <td className="muted">{t.note || "—"}</td>
                    <td className={`ta-right ${t.type === "income" ? "cyan" : "gold"}`}>
                      {t.type === "expense" ? "-" : "+"}{fmtMoney(t.amount)}
                    </td>
                    <td className="ta-right">
                      <button className="icon-btn sm danger" onClick={() => deleteTx(t.userEmail, t.id)}>
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DATA */}
      {tab === "data" && (
        <div className="admin-split">
          <div className="glass admin-panel data-panel">
            <div className="data-icon ok"><FiDownload /></div>
            <h3>Export application data</h3>
            <p className="muted">Download a complete JSON snapshot of every key stored in this browser.</p>
            <button className="btn btn-primary" onClick={exportAll}>
              <FiDownload style={{marginRight:6}} /> Export all data (JSON)
            </button>
          </div>

          <div className="glass admin-panel data-panel danger-panel">
            <div className="data-icon danger"><FiAlertTriangle /></div>
            <h3>Danger zone</h3>
            <p className="muted">Permanently wipe every user, transaction, budget and setting. This cannot be undone.</p>
            <button className="btn btn-danger" onClick={wipeAll}>
              <FiTrash2 style={{marginRight:6}} /> Wipe all app data
            </button>
          </div>

          <div className="glass admin-panel storage-panel">
            <div className="panel-head">
              <h3>Storage keys <span className="count-pill">
                {Object.keys(localStorage).filter((k) => k.startsWith("et_")).length}
              </span></h3>
              <span className="muted"><FiCheckCircle style={{verticalAlign:"-2px"}} /> Local only</span>
            </div>
            <ul className="storage-list">
              {Object.keys(localStorage).filter((k) => k.startsWith("et_")).map((k) => (
                <li key={k}>
                  <code>{k}</code>
                  <span className="muted">{(localStorage.getItem(k) || "").length} chars</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <Modal open={!!resetUser} title={`Reset password — ${resetUser?.email || ""}`} onClose={() => setResetUser(null)}>
        <div className="field">
          <label>New password</label>
          <input
            type="password"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            placeholder="Min 6 characters"
          />
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setResetUser(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={submitReset}>Update password</button>
        </div>
      </Modal>
    </div>
  );
}

function KpiTile({ icon: Icon, tone, label, value, foot }) {
  return (
    <div className={`glass kpi-tile tone-${tone}`}>
      <div className="kpi-icon"><Icon /></div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-foot">{foot}</div>
    </div>
  );
}
