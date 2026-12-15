import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client.js";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState(params.get("token") ? "verifying" : "sent");
  const [message, setMessage] = useState("");
  useEffect(() => {
    const token = params.get("token");
    if (!token) return;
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
        <Link to="/login">Go to sign in</Link>
      </div>
    </section>
  );
}
