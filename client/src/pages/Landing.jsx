import { Link } from "react-router-dom";

function Landing() {
  return (
    <div className="page">
      <h1>LiftMetrics</h1>
      <p className="tagline">Log your workouts. Watch your progress.</p>

      <section>
        <h2>About the app</h2>
        <p>
          LiftMetrics helps you keep every workout in one place. Write down your
          exercises, sets, reps and weights, then see how much stronger you get
          over time.
        </p>
      </section>

      <section>
        <h2>What you can do</h2>
        <ul>
          <li>Log workouts with exercises, sets, reps and weight</li>
          <li>See your full workout history</li>
          <li>Track your progress with graphs</li>
          <li>Set fitness goals</li>
        </ul>
      </section>

      <div className="buttons">
        <Link to="/login">Login</Link>
        <Link to="/signup">Sign up</Link>
      </div>
    </div>
  );
}

export default Landing;