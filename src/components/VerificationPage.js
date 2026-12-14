import { useState } from "react";
import { sendEmailVerification, reload } from "firebase/auth";
export default function VerificationPage({ user, onVerified, onExit }) {
  const [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  async function check(send) {
    setBusy(true);
    try {
      if (send) {
        await sendEmailVerification(user);
        setStatus("Email sent. Check your inbox.");
      } else {
        await reload(user);
        if (user.emailVerified) {
          await user.getIdToken(true);
          onVerified();
        } else
          setStatus("Waiting for verification. Open the link in your email.");
      }
    } catch {
      setStatus("Unable to verify. Try again shortly.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel signin">
      <h1>Verify your email</h1>
      <p>Open the verification link sent to {user.email}.</p>
      <p role="status">{status}</p>
      <div className="stack">
        <button
          className="primary"
          disabled={busy}
          onClick={() => check(false)}
        >
          Check verification
        </button>
        <button disabled={busy} onClick={() => check(true)}>
          Resend email
        </button>
        <button onClick={onExit}>Sign out</button>
      </div>
    </section>
  );
}
