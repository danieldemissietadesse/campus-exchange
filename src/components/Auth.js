import { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";

export default function Auth({ auth }) {
  const [joining, setJoining] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const { email, password, confirm } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    if (!/^[^@\s]+@wit\.edu$/i.test(email))
      return setError("Use a WIT email address ending in @wit.edu.");
    if (password.length < 8 && joining)
      return setError("Use at least eight characters.");
    if (joining && confirm !== password)
      return setError("Passwords do not match.");
    setBusy(true);
    setError("");
    try {
      if (joining) {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        await sendEmailVerification(user);
      } else await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError(
        "Could not sign in or register. Check your details and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel signin">
      <span className="eyebrow">Campus Exchange</span>
      <h1>{joining ? "Join your campus" : "Sign in"}</h1>
      <form onSubmit={submit}>
        <label>
          WIT email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={joining ? "new-password" : "current-password"}
            required
          />
        </label>
        {joining && (
          <label>
            Confirm password
            <input
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
            />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="primary">
          {joining ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        className="text"
        onClick={() => {
          setJoining(!joining);
          setError("");
        }}
      >
        {joining ? "Have an account? Sign in" : "Create an account"}
      </button>
    </section>
  );
}
