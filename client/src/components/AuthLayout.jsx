import { Link, useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Spotlight } from "./motion-primitives/spotlight";
import "./AuthLayout.css";

const PERSON_IMAGE = "/dumbell.png";
const swap = { type: "spring", stiffness: 90, damping: 18 };

function AuthLayout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const isSignup = pathname === "/signup";

  const tabs = [
    { to: "/login", label: "Sign in", active: !isSignup },
    { to: "/signup", label: "Sign up", active: isSignup },
  ];
   return (
    <MotionConfig reducedMotion="user">
      <div className="auth-page">
        <div className="auth-bg" />
        <div className="auth-orb orb-one" />
        <div className="auth-orb orb-two" />

        <header className="auth-nav">
          <Link to="/" className="auth-logo">
            <span className="auth-logo-mark">LM</span>
            LiftMetrics
          </Link>

          <nav className="auth-links">
            <Link to="/" className="auth-home">
              Home
            </Link>
            {tabs.map((tab) => (
              <Link
                key={tab.to}
                to={tab.to}
                className={`auth-tab ${tab.active ? "active" : ""}`}
              >
                {tab.active && (
                  <motion.span
                    layoutId="auth-tab-pill"
                    className="auth-tab-pill"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="auth-tab-label">{tab.label}</span>
              </Link>
            ))}
          </nav>
        </header>

        <motion.main
          className={`auth-stage ${isSignup ? "is-signup" : ""}`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div layout="position" transition={swap} className="auth-figure">
            <motion.img
              src={PERSON_IMAGE}
              alt=""
              aria-hidden="true"
              className="auth-person"
              initial={false}
              animate={{ scaleX: isSignup ? 1 : -1 }}
              transition={swap}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </motion.div>

          <motion.div layout="position" transition={swap} className="auth-panel">
            <div className="auth-card">
              <Spotlight size={300} springOptions={{ bounce: 0 }} />

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.25 }}
                >
                  {outlet}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.main>
      </div>
    </MotionConfig>
  );
}

export default AuthLayout;