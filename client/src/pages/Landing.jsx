import { Link } from "react-router-dom";
import "./Landing.css";
import "./Glitch.css";
import {Tilt} from "../components/motion-primitives/tilt";
import { Spotlight } from "../components/motion-primitives/spotlight";
 import { AnimatedBackground } from "../components/motion-primitives/animated-background";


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
const tiltSpring = { stiffness: 26.7, damping: 4.1, mass: 0.2 };

function FeatureCard({ title, children }) {
  return (
    <Tilt
      rotationFactor={6}
      isRevese
      style={{ transformOrigin: "center center" }}
      springOptions={tiltSpring}
      className="tilt-card"
    >
      <Spotlight size={248} springOptions={tiltSpring} />
      <article className="feature-card">
        <h3>{title}</h3>
        <p>{children}</p>
      </article>
    </Tilt>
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
          <AnimatedBackground
            style={{
              background: "#ffffff",
              border: "none",
              borderRadius: "9999px",
            }}
            transition={{
              type: 'spring',
              bounce: 0.2,
              duration: 0.3,
            }}
            enableHover
          >
            <a href="#features" data-id="features">
              Features
            </a>
            <a href="#how-it-works" data-id="how-it-works">
              How it works
            </a>
          </AnimatedBackground>
        </nav>



        <div className="landing-actions">
          <Link to="/login" className="login-link">
            Login
            <span className="circle small">
              <ArrowIcon />
            </span>
          </Link>
          {/* <Link to="/signup" className="signup-btn">
            Sign up
          </Link> */}
        </div>
      </header>

      <section className="hero">
        <div className="hero-grain" />

        <div className="hero-word" aria-hidden="true">
          <span data-text="Build.">Build.</span>
          <span data-text="Grow.">Grow.</span>
        </div>

        <img
          className="hero-person"
          src="/hero-cutout.png"
          alt="Athlete lifting in a dark gym"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <img
          className="hero-person hero-person-ghost ghost-cyan"
          src="/hero-cutout.png"
          alt=""
          aria-hidden="true"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <img
          className="hero-person hero-person-ghost ghost-pink"
          src="/hero-cutout.png"
          alt=""
          aria-hidden="true"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="hero-copy">
          <p className="eyebrow">Workout tracker</p>
          <h1>
            Track every rep.
            <br />
            Watch yourself grow.
          </h1>
          <p className="hero-text">
            Log every set, rep and weight, see your progress in charts, and
            reach the goals you set. Free to use, on any device.
          </p>
          <Link to="/signup" className="cta">
            <span className="circle">
              <ArrowIcon />
            </span>
            Get started free
          </Link>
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
      <div className="hero-blur-seam" aria-hidden="true" />
      <section id="features" className="section">
        <h2>What you can do</h2>
                <div className="feature-grid">
          <FeatureCard title="Log workouts">
            Write down your exercises, sets, reps and weight for every
            session, and edit them any time.
          </FeatureCard>
          <FeatureCard title="See your progress">
            Charts show how your weight, reps and total volume change over
            time for each exercise.
          </FeatureCard>
          <FeatureCard title="Set goals">
            Pick a target for any lift and watch the bar fill up as you get
            closer.
          </FeatureCard>
          <FeatureCard title="Get suggestions">
            Simple tips point out what to work on next, based on your
            history and goals.
          </FeatureCard>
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