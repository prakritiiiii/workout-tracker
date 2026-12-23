import { Link } from "react-router-dom";
import "./AuthLayout.css";

function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="auth-page">
      <div className="auth-bg" />

      <Link to="/" className="auth-logo">
        <span className="auth-logo-mark">LM</span>
        LiftMetrics
      </Link>

      <div className="auth-card">
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
        <div className="auth-footer">{footer}</div>
      </div>
    </div>
  );
}

export default AuthLayout;