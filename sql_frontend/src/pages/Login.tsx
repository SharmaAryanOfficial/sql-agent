import React, { useState } from "react";
import { postLogin, postRegister, getMe } from "../api";
import { setToken } from "../auth";
import "../styles.css";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("demo@local");
  const [username, setUsername] = useState("demo");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleLogin(e?: React.SyntheticEvent) {
    e?.preventDefault();
    setErr(null);
    setInfo(null);
    setLoading(true);
    try {
      const token = await postLogin(email, password);
      setToken(token.access_token);
      // optional: fetch user to confirm
      await getMe().catch(() => {});
      window.location.href = "/";
    } catch (error: any) {
      setErr(error?.body?.detail || error?.body || String(error));
      setLoading(false);
    }
  }

  async function handleRegister(e?: React.SyntheticEvent) {
    e?.preventDefault();
    setErr(null);
    setInfo(null);
    setLoading(true);
    try {
      // register
      await postRegister(email, username, password);

      // auto sign-in after registration
      const token = await postLogin(email, password);
      setToken(token.access_token);
      await getMe().catch(() => {});
      window.location.href = "/";
    } catch (error: any) {
      setErr(error?.body?.detail || error?.body || String(error));
      setLoading(false);
    }
  }

  return (
    <div className="login-hero">
      <div className="auth-card" role="main" aria-labelledby="authTitle">
        <header className="auth-header">
          <div>
            <h2 id="authTitle" className="auth-title">
              {mode === "login" ? "Sign in" : "Create account"}
            </h2>
            <p className="auth-sub">Fast access to your SQL Agent workspace</p>
          </div>
        </header>

        <form
          className="auth-form"
          onSubmit={mode === "login" ? handleLogin : handleRegister}
          noValidate
        >
          <div className="form-row">
            <label className="input-label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          {mode === "register" && (
            <div className="form-row">
              <label className="input-label" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                className="form-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="pick-a-handle"
              />
            </div>
          )}

          <div className="form-row">
            <label className="input-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>

          <div className="actions">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (mode === "login" ? "Signing…" : "Creating…") : (mode === "login" ? "Sign in" : "Create account")}
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setErr(null);
                setInfo(null);
              }}
            >
              {mode === "login" ? "Create an account" : "Have an account? Sign in"}
            </button>
          </div>

          <div className="meta-row">
            <small className="small-muted">Tip: demo account demo@local / demo1234 (mock)</small>
          </div>

          {err && <div className="error" role="alert">{String(err)}</div>}
          {info && <div className="info small-muted">{info}</div>}
        </form>
      </div>
    </div>
  );
}
