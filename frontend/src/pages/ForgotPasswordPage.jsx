import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const { data } = await api.post("/auth/password/forgot", { email });
      setMessage(data.message);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">Account recovery</span>
        <h1>Reset your password</h1>
        <p>Enter the email address on your EchoDwell account. If it exists, we will send a reset link.</p>
        {error && <div className="notice error">{error}</div>}
        {message && <div className="notice success">{message}</div>}
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <button disabled={busy}>{busy ? "Sending..." : "Send reset link"}</button>
        <p><Link to="/login">Back to sign in</Link></p>
      </form>
    </section>
  );
}
