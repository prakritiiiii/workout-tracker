import { useEffect } from "react"; 
import { NavLink, Outlet } from "react-router-dom";
import {
  House,
  Dumbbell,
  ClipboardList,
  History,
  TrendingUp,
  User,
  LogOut,
  BookOpen,
} from "lucide-react";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import "./AppShell.css";

const links = [
  { to: "/dashboard", label: "Home", icon: House },
  { to: "/workout", label: "Workout", icon: Dumbbell },
  { to: "/exercises", label: "Exercises", icon: BookOpen },
  { to: "/routines", label: "Routines", icon: ClipboardList },
  { to: "/history", label: "History", icon: History },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/profile", label: "Profile", icon: User },
];

function AppShell() {
  const { user, token,logout, updateUser } = useAuth();

  useEffect(() => {
    const syncUser = async () => {
      try {
        const data = await apiRequest("/api/auth/me", { token });
        updateUser(data.user);
      } catch (err) {
        if (err.message.includes("log in again") || err.message === "Not logged in") {
          logout();
        }
      }
    };
    syncUser();
  }, []);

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