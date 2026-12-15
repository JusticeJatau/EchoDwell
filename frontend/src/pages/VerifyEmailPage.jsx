import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client.js";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState(params.get("token") ? "verifying" : "sent");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const verificationStarted = useRef(false);
  const resend = async (event) => {
    event.preventDefault();
    setSending(true);
    setMessage("");
    try {
      const { data } = await api.post("/auth/verification/resend", { email });
      setMessage(data.message);
    } catch (error) { setMessage(error.message); }
    finally { setSending(false); }
  };
  useEffect(() => {
    const token = params.get("token");
    if (!token || verificationStarted.current) return;
    verificationStarted.current = true;
    api.post("/auth/verify-email", { token })
      .then(({ data }) => { setMessage(data.message); setStatus("success"); })
      .catch((error) => { setMessage(error.message); setStatus("error"); });
  }, [params]);
  return (
    <section className="auth-page">
      <div className="auth-card">
        <span className="eyebrow">Email confirmation</span>
        <h1>{status === "verifying" ? "Verifying your email" : status === "success" ? "Email verified" : status === "error" ? "Verification link unavailable" : "Check your inbox"}</h1>
        <p>{message || (status === "sent" ? "We sent a verification link to the email address you registered with. Open it to activate your account." : "Please wait while we confirm your email address.")}</p>
        {(status === "sent" || status === "error") && <form onSubmit={resend}><label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label><button disabled={sending}>{sending ? "Sending..." : "Resend verification email"}</button></form>}
        <Link to="/login">Go to sign in</Link>
      </div>
    </section>
  );
}
