import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ListChecks,
  TrendingUp,
  FileText,
  Settings as SettingsIcon,
  Bell,
} from "lucide-react";
import { getCurrentUser } from "../utils/helpers.js";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, match: (p) => p.startsWith("/dashboard") },
  { to: "/habits", label: "Habits", icon: ListChecks, match: (p) => p.startsWith("/habits") },
  { to: "/progress/weekly", label: "Progress", icon: TrendingUp, match: (p) => p.startsWith("/progress") },
  { to: "/reports", label: "Reports", icon: FileText, match: (p) => p.startsWith("/reports") },
  { to: "/settings", label: "Settings", icon: SettingsIcon, match: (p) => p.startsWith("/settings") },
];

const TITLES = {
  "/dashboard": "Dashboard",
  "/habits": "Habit Management",
  "/progress/weekly": "Weekly Progress",
  "/progress/monthly": "Monthly Progress",
  "/reports": "Reports",
  "/settings": "Settings",
};

export default function AppShell() {
  const user = getCurrentUser();
  const { pathname } = useLocation();
  const title = TITLES[pathname] || "HabitFlow";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <span className="brand__mark">
            <span>HF</span>
          </span>
          <span className="brand__name">
            Habit<em>Flow</em>
          </span>
        </NavLink>

        <div className="nav-group">
          <div className="nav-label">Command Center</div>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={`nav-link ${item.match(pathname) ? "is-active" : ""}`}>
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="status-chip">
            <span>All systems nominal</span>
          </div>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="topbar__title">{title}</div>
          <div className="topbar__right">
            <button className="icon-btn" aria-label="Notifications">
              <Bell size={17} />
            </button>
            <div className="avatar" title={user.name}>
              {user.initials}
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      <nav className="mobile-tabbar">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} className={item.match(pathname) ? "is-active" : ""}>
            <item.icon size={19} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
