import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import  PasswordInput from "../components/PasswordInput";
import GoogleButton from "../components/GoogleButton";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: form,
      });
      saveAuth(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

   return (
    <>
      <h1>Hello! Welcome back</h1>
      <p className="auth-subtitle">Log in to see your workouts and progress.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          name="email"
          placeholder="Enter email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <PasswordInput
          name="password"
          placeholder="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <AnimatePresence>
          {error && (
            <motion.p
              key={error}
              className="error"
              role="alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0, x: [0, -8, 8, -6, 6, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button type="submit" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" />
              Logging in...
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <GoogleButton text="signin_with" onError={setError} />

      <div className="auth-footer">
        Don't have an account? <Link to="/signup">Create account</Link>
      </div>
    </>
  );
}

export default Login;