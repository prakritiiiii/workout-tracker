import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

let scriptPromise = null;

// loads Google's sign-in script once for the whole app
function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Could not load Google sign-in"));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

function GoogleButton({ text = "signin_with", onError }) {
  const slot = useRef(null);
  const [failed, setFailed] = useState(false);
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  // Google calls this after the person picks an account
  const handleCredential = useRef(null);
  handleCredential.current = async (credential) => {
    onError("");
    try {
      const data = await apiRequest("/api/auth/google", {
        method: "POST",
        body: { credential },
      });
      saveAuth(data);
      navigate("/dashboard");
    } catch (err) {
      onError(err.message);
    }
  };

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled || !slot.current) return;

        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => handleCredential.current(response.credential),
        });

        slot.current.innerHTML = "";
        window.google.accounts.id.renderButton(slot.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text,
          logo_alignment: "center",
          width: Math.min(400, Math.max(200, slot.current.offsetWidth)),
        });
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
    };
  }, [text]);

  // no client ID yet, or the script was blocked: show nothing
  //if (!CLIENT_ID || failed) return null;
    if (!CLIENT_ID) {
    return <p className="auth-subtitle">Google ID missing (VITE_GOOGLE_CLIENT_ID)</p>;
  }
  if (failed) {
    return <p className="auth-subtitle">Google script could not load</p>;
  }

  return (
    <div className="social">
      <div className="divider">
        <span>Or continue with</span>
      </div>
      <div className="google-slot" ref={slot} />
    </div>
  );
}

export default GoogleButton;