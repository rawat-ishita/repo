import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { extractErrorMessage } from "../../api/axios";
import "./LoginModal.css";

export default function LoginModal({ onSuccess, onClose }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email, password });
      onSuccess();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-modal-backdrop" onClick={onClose}>
      <div className="login-modal panel" onClick={(e) => e.stopPropagation()}>
        <button className="login-modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <h3>Log in to book</h3>
        <p className="login-modal-subtitle">We'll bring you right back to this flight.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="modal-email">Email</label>
            <input
              id="modal-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="modal-password">Password</label>
            <input
              id="modal-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}
