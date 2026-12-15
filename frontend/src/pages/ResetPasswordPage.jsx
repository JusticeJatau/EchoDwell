import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client.js";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError(""); setMessage("");
    if (password !== confirm) return setError("The passwords do not match.");
    setBusy(true);
    try {
      const { data } = await api.post("/auth/password/reset", { token: params.get("token"), password });
      setMessage(data.message);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">Account recovery</span>
        <h1>Choose a new password</h1>
        {error && <div className="notice error">{error}</div>}
        {message && <div className="notice success">{message}</div>}
        <label>New password<input type="password" minLength="8" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <label>Confirm password<input type="password" minLength="8" required value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
        <button disabled={busy || !params.get("token")}>{busy ? "Updating..." : "Update password"}</button>
        <p><Link to="/login">Back to sign in</Link></p>
      </form>
    </section>
  );
}
