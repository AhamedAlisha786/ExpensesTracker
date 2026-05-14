import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  FiHome,
  FiList,
  FiPieChart,
  FiTarget,
  FiFileText,
  FiShield,
  FiLogOut,
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useUser } from "@/context/UserContext.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: FiHome },
  { to: "/expenses", label: "Expenses", icon: FiList },
  { to: "/analytics", label: "Analytics", icon: FiPieChart },
  { to: "/budget", label: "Budget", icon: FiTarget },
  { to: "/reports", label: "Reports", icon: FiFileText },
];

export default function Sidebar() {
  const { user, isAdmin, logout, settings, setSettings } = useUser();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <button className="sidebar-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu">
        {open ? <FiX /> : <FiMenu />}
      </button>
      <aside className={`sidebar ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
        <div className="sidebar-brand">
          <div className="brand-mark">L</div>
          <div>
            <div className="brand-name">Lumen</div>
            <div className="brand-tag">Wealth tracker</div>
          </div>
        </div>

        <div className="nav-section-label">Overview</div>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <l.icon />
            <span>{l.label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="nav-section-label">Administration</div>
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link admin-link ${isActive ? "active" : ""}`}
            >
              <FiShield />
              <span>Admin</span>
              <span className="admin-tag">ADMIN</span>
            </NavLink>
          </>
        )}

        <div className="sidebar-footer">
          <div className="user-chip">{initials}</div>
          <div className="user-meta">
            <div className="nm">{user?.name}</div>
            <div className="em">{user?.email}</div>
          </div>
          <button
            className="icon-btn"
            title="Toggle theme"
            onClick={() =>
              setSettings({ ...settings, theme: settings.theme === "dark" ? "light" : "dark" })
            }
          >
            {settings.theme === "dark" ? <FiSun /> : <FiMoon />}
          </button>
          <button
            className="icon-btn"
            title="Logout"
            onClick={() => {
              logout();
              nav("/login");
            }}
          >
            <FiLogOut />
          </button>
        </div>
      </aside>
    </>
  );
}
