import React from "react";
import { Navigate } from "react-router-dom";
import { Outlet, NavLink, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  QrCode,
  LogOut,
  ShieldCheck,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { getMe, logoutAdmin } from "../api/qrApi";

const NAV = [
  { to: "/dashboard", label: "QR Dashboard", icon: QrCode, end: true },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = React.useState(null);
  const [state, setState] = React.useState("loading"); // loading | ready | redirect

  React.useEffect(() => {
    let active = true;
    getMe()
      .then((res) => {
        if (active) {
          setAdmin(res.admin);
          setState("ready");
        }
      })
      .catch(() => {
        if (active) setState("redirect");
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await logoutAdmin();
    navigate("/login", { replace: true });
  }

  if (state === "loading") {
    return (
      <div className="adm-boot">
        <Loader2 size={26} className="spin" />
        <span>Checking session…</span>
      </div>
    );
  }
  if (state === "redirect") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <span className="adm-brand-mark">
            <ShieldCheck size={18} />
          </span>
          <div>
            <b>Madhav Admin</b>
            <small>Medical Store Panel</small>
          </div>
        </div>

        <nav className="adm-nav">
          <span className="adm-nav-title">Management</span>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `adm-nav-link${isActive ? " active" : ""}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="adm-side-foot">
          <div className="adm-user">
            <span className="adm-avatar">
              {admin?.name?.[0]?.toUpperCase() || "A"}
            </span>
            <div>
              <b>{admin?.name || "Admin"}</b>
              <small>{admin?.email || "—"}</small>
            </div>
          </div>
          <button type="button" className="adm-logout" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
          <Link
            to="/"
            className="adm-storefront"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} /> View Storefront
          </Link>
        </div>
      </aside>

      <div className="adm-main">
        <Outlet />
      </div>
    </div>
  );
}
