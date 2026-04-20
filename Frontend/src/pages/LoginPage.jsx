import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/LoginPage.module.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "", fullName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const passwordStrength = useMemo(() => {
    const value = form.password || "";
    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    return Math.min(score, 4);
  }, [form.password]);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await api.register({
          username: form.username,
          password: form.password,
          fullName: form.fullName
        });
      }
      const authResponse = await api.login({ username: form.username, password: form.password });
      login(authResponse);
      navigate("/home");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.layout}>
        <section className={styles.heroCard}>
          <span className={styles.heroTag}>Secure Access Gateway</span>
          <h1>Vivek Bank Enterprise Access</h1>
          <p>Secure digital banking workspace for retail, business, and wealth journeys.</p>
          <div className={styles.trustGrid}>
            <article>
              <h3>30 min</h3>
              <p>Session control with secure auto-expiry</p>
            </article>
            <article>
              <h3>24x7</h3>
              <p>Payments, transfers, cards, and account actions</p>
            </article>
            <article>
              <h3>AI Guard</h3>
              <p>Fraud alerts with one-line risk explanations</p>
            </article>
            <article>
              <h3>OAuth</h3>
              <p>Google sign-in with secure token handling</p>
            </article>
          </div>
          <div className={styles.pills}>
            <span>Regulated workflow</span>
            <span>Audit events enabled</span>
            <span>Realtime account actions</span>
          </div>
          <div className={styles.heroFooter}>
            <p>ISO-style access controls</p>
            <p>Continuous risk monitoring</p>
            <p>Protected customer sessions</p>
          </div>
        </section>
        <form className={styles.form} onSubmit={onSubmit}>
          <h2>{mode === "login" ? "Sign in to workspace" : "Create secure profile"}</h2>
          <p className={styles.subTitle}>Enterprise-grade access for Vivek Bank customers.</p>
          <div className={styles.modeSwitch}>
            <button type="button" onClick={() => setMode("login")} disabled={mode === "login"}>
              Login
            </button>
            <button type="button" onClick={() => setMode("register")} disabled={mode === "register"}>
              Register
            </button>
          </div>
          {mode === "register" && (
            <>
              <label htmlFor="fullName">Full Name</label>
              <input id="fullName" name="fullName" placeholder="Your full name" value={form.fullName} onChange={onChange} required />
            </>
          )}
          <label htmlFor="username">Username</label>
          <input id="username" name="username" placeholder="Enter username" value={form.username} onChange={onChange} required />
          <label htmlFor="password">Password</label>
          <div className={styles.passwordWrap}>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={form.password}
              onChange={onChange}
              required
            />
            <button type="button" className={styles.inlineButton} onClick={() => setShowPassword((prev) => !prev)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {mode === "register" && (
            <div className={styles.passwordMeter}>
              <span>Password strength</span>
              <div className={styles.meterTrack}>
                <div className={styles.meterFill} style={{ width: `${passwordStrength * 25}%` }} />
              </div>
            </div>
          )}
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Register and Login"}
          </button>
          <a className={styles.googleButton} href="http://localhost:8080/oauth2/authorization/google">
            Continue with Google
          </a>
          <p className={styles.helperNote}>
            By continuing, you agree to secure monitoring and platform terms to protect your account.
          </p>
        </form>
      </div>
    </div>
  );
}
