import { Link } from "react-router-dom";
import "./Landing.css";

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/" className="landing-logo">
          <span className="logo-mark">LM</span>
          LiftMetrics
        </Link>

        <nav className="landing-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </nav>

        <div className="landing-actions">
          <Link to="/login" className="login-link">
            Login
            <span className="circle small">
              <ArrowIcon />
            </span>
          </Link>
          <Link to="/signup" className="signup-btn">
            Sign up
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-main">
          <div className="hero-content">
            <p className="eyebrow">More than a notebook</p>

            <h1>
              <span className="word-white">Track</span>
              <span className="word-red">every rep</span>
              <span className="word-ghost">get stronger</span>
            </h1>

            <ul className="hero-points">
              <li>Log every set, rep and weight</li>
              <li>See your progress in charts</li>
              <li>Reach the goals you set</li>
            </ul>

            <Link to="/signup" className="cta">
              <span className="circle">
                <ArrowIcon />
              </span>
              Get started free
            </Link>
          </div>

          <div className="hero-cards">
            <a href="#features" className="glass-card">
              <span>
                Progress
                <br />
                charts
              </span>
              <ArrowIcon />
            </a>
            <a href="#features" className="glass-card">
              <span>
                Goal
                <br />
                tracking
              </span>
              <ArrowIcon />
            </a>
          </div>
        </div>

        <div className="hero-stats">
          <div>
            <strong>Free</strong>
            <span>No payment needed</span>
          </div>
          <div>
            <strong>24/7</strong>
            <span>Open on any device</span>
          </div>
          <div>
            <strong>Every set</strong>
            <span>Reps and weight logged</span>
          </div>
        </div>
      </section>

      <section id="features" className="section">
        <h2>What you can do</h2>
        <div className="feature-grid">
          <article className="feature-card">
            <h3>Log workouts</h3>
            <p>
              Write down your exercises, sets, reps and weight for every
              session, and edit them any time.
            </p>
          </article>
          <article className="feature-card">
            <h3>See your progress</h3>
            <p>
              Charts show how your weight, reps and total volume change over
              time for each exercise.
            </p>
          </article>
          <article className="feature-card">
            <h3>Set goals</h3>
            <p>
              Pick a target for any lift and watch the bar fill up as you get
              closer.
            </p>
          </article>
          <article className="feature-card">
            <h3>Get suggestions</h3>
            <p>
              Simple tips point out what to work on next, based on your
              history and goals.
            </p>
          </article>
        </div>
      </section>

      <section id="how-it-works" className="section">
        <h2>How it works</h2>
        <ol className="steps">
          <li>
            <span className="step-number">01</span>
            <h3>Create an account</h3>
            <p>Sign up for free with your email.</p>
          </li>
          <li>
            <span className="step-number">02</span>
            <h3>Log your workouts</h3>
            <p>Add exercises after each session. It takes a minute.</p>
          </li>
          <li>
            <span className="step-number">03</span>
            <h3>Watch yourself grow</h3>
            <p>Check your charts and goals and keep pushing.</p>
          </li>
        </ol>
      </section>

      <footer className="landing-footer">
        &copy; {new Date().getFullYear()} LiftMetrics
      </footer>
    </div>
  );
}

export default Landing;