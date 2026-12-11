import React, { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Loader2,
  Store,
} from "lucide-react";
import { getMe, loginAdmin } from "../api/qrApi";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    getMe()
      .then(() => {
        if (mounted) navigate("/dashboard", { replace: true });
      })
      .catch(() => {
        if (mounted) setChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginAdmin({ email, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="adm-auth-screen">
        <div className="adm-auth-card center">
          <Loader2 size={22} className="spin" />
          <p>Verifying session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-auth-screen">
      <div className="adm-auth-visual">
        <div className="adm-auth-visual-inner">
          <span className="adm-auth-logo">
            <ShieldCheck size={26} />
          </span>
          <h2>Madhav Medical Store</h2>
          <p>
            Admin control center for dynamic QR codes, destination management
            and scan analytics.
          </p>
          <ul>
            <li>Dynamic QR redirect management</li>
            <li>High-resolution PNG / SVG downloads</li>
            <li>Daily, monthly, device &amp; browser analytics</li>
          </ul>
        </div>
      </div>

      <div className="adm-auth-formside">
        <form onSubmit={handleSubmit} className="adm-auth-card">
          <span className="adm-auth-badge">
            <ShieldCheck size={14} /> Secure Admin Access
          </span>
          <h1>Welcome back</h1>
          <p className="adm-muted">Sign in to manage your QR codes.</p>

          <label className="adm-field">
            <span>Admin Email</span>
            <div className="adm-input-wrap">
              <Mail size={16} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@madhavmedical.in"
                autoComplete="email"
              />
            </div>
          </label>

          <label className="adm-field">
            <span>Password</span>
            <div className="adm-input-wrap">
              <Lock size={16} />
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="adm-eye-btn"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="adm-alert error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="adm-btn primary block"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={17} className="spin" /> Signing in…
              </>
            ) : (
              <>
                Sign in to Dashboard <ArrowRight size={17} />
              </>
            )}
          </button>

          <a href="/" className="adm-back-link">
            <Store size={14} /> Back to Storefront
          </a>
        </form>
      </div>
    </div>
  );
}
