import { useState } from "react";
import { api } from "../api";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await api.access({ email });
      localStorage.setItem("token", data.access_token);
      await onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="visual-content">
          <div className="badge">ACADEMIC RESEARCH</div>
          <h1>
            Gym Infection
            <br />
            Prevention
          </h1>
          <p>Learn • Practise • Protect</p>
        </div>
      </section>

      <section className="auth-container">
        <div className="auth-card">
          <div className="shield">🛡️</div>
          <h2>Participant Portal</h2>
          <p className="muted">
            Enter your email to begin or continue your research session.
          </p>

          {error && <div className="error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
            />

            <button className="primary-button full" disabled={loading}>
              {loading ? "Entering..." : "CONTINUE TO PORTAL"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
