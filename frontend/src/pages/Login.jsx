import { useState } from "react";
import { useAuth } from "../context/authValue";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useToast } from "../context/toastValue";
import { Loader, ArrowRight } from "lucide-react";
import { GoogleIcon, GitHubIcon } from "../features/homepage/BrandIcons";
import { API_URL } from "../config/api";
import AuthIntro from "./AuthIntro";
import "./login.css";

const handleOAuthLogin = (provider, destination) => {
  sessionStorage.setItem("edubits:after-oauth", destination);
  window.location.href = `${API_URL}/auth/${provider}`;
};

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const destination = ["/sgpa", "/internal", "/quizzes"].includes(state?.from) ? state.from : "/resources";
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      showToast("Please enter your email and password", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Login failed", "error");
        return;
      }

      login(data);
      navigate(destination);
    } catch {
      showToast("Could not reach the server. Is it running?", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthIntro />
      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-form-header">
            <h1>Welcome back</h1>
            <p>Log in to continue studying.</p>
          </div>

          <div className="auth-oauth-buttons">
            <button
              type="button"
              className="btn btn-secondary auth-oauth-btn auth-oauth-btn--google"
              onClick={() => handleOAuthLogin("google", destination)}
            >
              <GoogleIcon /> Continue with Google
            </button>
            <button
              type="button"
              className="btn btn-secondary auth-oauth-btn auth-oauth-btn--github"
              onClick={() => handleOAuthLogin("github", destination)}
            >
              <GitHubIcon /> Continue with GitHub
            </button>
          </div>

          <div className="auth-divider">or</div>

          <form onSubmit={handleLogin} className="auth-form">
            <div className="input-group">
              <input
                type="email"
                id="auth-email" name="email" autoComplete="username"
                placeholder=" "
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label htmlFor="auth-email">Email</label>
            </div>

            <div className="input-group">
              <input
                type="password"
                id="auth-password" name="password" autoComplete="current-password"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <label htmlFor="auth-password">Password</label>
            </div>

            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? (
                <span className="btn-loading">
                  <Loader size={16} className="spin-icon" />
                  Waking server...
                </span>
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <p className="auth-footer">
            New to Edubits?
            <Link to="/register" state={state}>
              Create account <ArrowRight size={14} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
