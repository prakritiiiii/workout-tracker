import { NavLink, Outlet } from "react-router-dom";
import {
  House,
  Dumbbell,
  ClipboardList,
  History,
  TrendingUp,
  User,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AppShell.css";

const links = [
  { to: "/dashboard", label: "Home", icon: House },
  { to: "/workout", label: "Workout", icon: Dumbbell },
  { to: "/routines", label: "Routines", icon: ClipboardList },
  { to: "/history", label: "History", icon: History },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/profile", label: "Profile", icon: User },
];

function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <aside className="shell-nav">
        <div className="shell-logo">
          <span className="shell-logo-mark">LM</span>
          LiftMetrics
        </div>

        <nav className="shell-links">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `shell-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="shell-user">
          <span className="shell-user-name">{user?.name}</span>
          <button className="shell-logout" onClick={() => logout(true)}>
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  );
}

export default AppShell;