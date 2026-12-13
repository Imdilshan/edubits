import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/authValue";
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

export default function Register() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const destination = ["/sgpa", "/internal", "/quizzes"].includes(state?.from) ? state.from : "/resources";
  const { login } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      showToast("All fields are required", "error");
      return;
    }

    if (password.length < 12) {
      showToast("Password must be at least 12 characters", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Registration failed", "error");
        return;
      }

      login(data);
      showToast("Account created! Welcome to Edubits.", "success");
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
            <h1>Create your account</h1>
            <p>Free to use and ad-free.</p>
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

          <form onSubmit={handleRegister} className="auth-form">
            <div className="input-group">
              <input
                type="text"
                id="auth-name" name="name" autoComplete="name"
                placeholder=" "
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <label htmlFor="auth-name">Full Name</label>
            </div>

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
                id="auth-password" name="password" autoComplete="new-password"
                aria-describedby="password-hint"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <label htmlFor="auth-password">Password</label>
            </div>

            <small id="password-hint">Use at least 12 characters.</small>
            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? (
                <span className="btn-loading">
                  <Loader size={16} className="spin-icon" />
                  Creating account...
                </span>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?
            <Link to="/login" state={state}>
              Log in <ArrowRight size={14} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
