import { ResourcesLogo, QuizLogo, GpaLogo, InternalMarksLogo } from "../ToolLogos";
import { useToast } from "../../context/toastValue";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/authValue";
import { API_URL } from "../../config/api";
import { useState, useRef, useEffect } from "react";
import "./navbar.css";

import EditProfileModal from "./EditProfileModal";
import { getTheme, toggleTheme } from "../../utils/theme";

import {
  PanelsTopLeft, LogOut, Pencil, Image, Sun, Moon,
} from "lucide-react";

export default function Navbar() {
  const { user, setUser, logout } = useAuth();

  const [preview,         setPreview]         = useState(null);
  const [uploading,       setUploading]       = useState(false);
  const [open,            setOpen]            = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [theme,           setTheme]           = useState(getTheme);

  const { showToast } = useToast();
  const navigate    = useNavigate();
  const location    = useLocation();
  const dropdownRef = useRef();

  const handleLogout = () => { logout(); navigate("/"); };
  const handleTheme  = () => setTheme(toggleTheme());

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      showToast("Only JPG/PNG images allowed", "error"); return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast("Image size should be less than 2MB", "error"); return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setUploading(true);
      const res  = await fetch(`${API_URL}/auth/upload-avatar`, {
        method: "POST",
        credentials: "include",
        body:   formData,
      });

      if (!res.ok) {
        const err = await res.json();
        showToast(err.message || "Upload failed", "error");
        setPreview(null);
        return;
      }

      const data = await res.json();

      setUser(data.user);
      setPreview(null);

    } catch {
      console.error("Upload failed");
      showToast("Upload failed. Please try again.", "error");
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (!dropdownRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  const isActive     = (path) => location.pathname === path;
  const isQuizActive = ()     => location.pathname.startsWith("/quizzes");
  const isResActive = () => location.pathname.startsWith("/resources");

  const avatarSrc = preview || user?.avatar || "/images/default-avatar.jpg";

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner container">
        <div className="nav-left">
          <Link to="/" className="logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <img src="/images/edubits-squirrel.svg" alt="" className="logo-icon" width="28" height="28" />
            <span>Edubits</span>
          </Link>
        </div>

        <div className="nav-center desktop-nav">
          <Link to="/resources" className={`nav-link ${isResActive() ? "active" : ""}`}>Resources</Link>
          <Link to="/quizzes"  className={`nav-link ${isQuizActive()        ? "active" : ""}`}>Quiz</Link>
          <Link to="/sgpa"     className={`nav-link ${isActive("/sgpa")     ? "active" : ""}`}>SGPA</Link>
          <Link to="/internal" className={`nav-link ${isActive("/internal") ? "active" : ""}`}>Internals</Link>
        </div>

        <div className="nav-right" ref={dropdownRef} onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            dropdownRef.current.querySelector(".profile")?.focus();
          }
        }}>
          <button className="theme-toggle" aria-label="Toggle theme" onClick={handleTheme}>
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button type="button" className="profile" aria-label="Account options" aria-expanded={open} onClick={() => setOpen(!open)}>
            <img key={avatarSrc} src={avatarSrc} alt="avatar" className="nav-avatar" />
          </button>

          {open && (
            <div className="dropdown">
              <div className="dropdown-user">
                <img src={avatarSrc} alt="avatar" className="avatar" />
                <div>
                  <p className="name">{user?.name  || "User"}</p>
                  <p className="email">{user?.email || "No email"}</p>
                </div>
              </div>

              <div className="dropdown-divider" />
              {user?.role === "admin" && (
                <Link className="dropdown-item" to="/admin" onClick={() => setOpen(false)}>
                  <PanelsTopLeft size={14} /> Admin panel
                </Link>
              )}

              <button
                className="dropdown-item"
                onClick={() => { setOpen(false); setShowEditProfile(true); }}
              >
                <Pencil size={14} /> Edit Profile
              </button>

              <label className="dropdown-item" style={{ cursor: "pointer" }}>
                <Image size={14} />
                {uploading ? "Uploading..." : "Change Avatar"}
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  className="avatar-file"
                  disabled={uploading}
                  onChange={(e) => { setOpen(false); handleImageChange(e); }}
                />
              </label>

              <button className="dropdown-item logout" onClick={handleLogout}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
        </div>
      </nav>

      <nav className="mobile-bottom-nav">
        <Link to="/resources" className={`mobile-nav-item ${isResActive() ? "active" : ""}`}>
          <ResourcesLogo size={24} /><span>Resources</span>
        </Link>

        <Link to="/quizzes"  className={`mobile-nav-item ${isQuizActive() ? "active" : ""}`}>
          <QuizLogo size={24} /><span>Quiz</span>
        </Link>

        <Link to="/sgpa"     className={`mobile-nav-item ${isActive("/sgpa") ? "active" : ""}`}>
          <GpaLogo size={24} /><span>SGPA</span>
        </Link>

        <Link to="/internal" className={`mobile-nav-item ${isActive("/internal") ? "active" : ""}`}>
          <InternalMarksLogo size={24} /><span>Internals</span>
        </Link>
      
      </nav>
      {showEditProfile && (
        <EditProfileModal onClose={() => setShowEditProfile(false)} />
      )}
    </>
  );
}