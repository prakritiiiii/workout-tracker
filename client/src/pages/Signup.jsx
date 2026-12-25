import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/PasswordInput";
import GoogleButton from "../components/GoogleButton";

function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      const data = await apiRequest("/api/auth/register", {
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
      <h1>Create your account</h1>
      <p className="auth-subtitle">Free to use. Start tracking in a minute.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          required
        />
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
          placeholder="Password (at least 6 characters)"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          minLength={6}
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
              Creating account...
            </>
          ) : (
            "Sign up"
          )}
        </button>
      </form>

      <GoogleButton text="signup_with" onError={setError} />

      <div className="auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </div>
    </>
  );
}

export default Signup;