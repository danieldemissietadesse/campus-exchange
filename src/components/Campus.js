import { useEffect, useState, useCallback, useRef } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { init } from "@/app/firebaseConfig";
import Auth from "./Auth";
import VerificationPage from "./VerificationPage";
import { apiGet, remote } from "@/lib/api";

export default function Campus({ Marketplace }) {
  const [session, setSession] = useState(null),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let gone = false,
      unsubscribe;
    init()
      .then((auth) => {
        if (!gone)
          unsubscribe = onAuthStateChanged(auth, (user) =>
            setSession({ auth, user }),
          );
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      unsubscribe?.();
    };
  }, []);
  if (failed)
    return (
      <p role="alert">
        Unable to connect. Check the campus service configuration.
      </p>
    );
  if (!session) return <p>Connecting…</p>;
  const { auth, user } = session;
  if (!user) return <Auth auth={auth} />;
  const onExit = () => signOut(auth);
  if (!user.emailVerified)
    return (
      <VerificationPage
        user={user}
        onVerified={() => setSession({ auth, user })}
        onExit={onExit}
      />
    );
  if (!/@wit\.edu$/i.test(user.email))
    return <button onClick={onExit}>Sign out and use a WIT email</button>;
  return (
    <Connected
      key={user.uid}
      Marketplace={Marketplace}
      user={{ uid: user.uid, name: user.email.split("@")[0] }}
      onExit={onExit}
    />
  );
}
function Connected({ Marketplace, user, onExit }) {
  const [data, setData] = useState(null),
    [warning, setWarning] = useState("");
  const sequence = useRef(0);
  const invalidate = useCallback(() => {
    sequence.current += 1;
  }, []);
  const refresh = useCallback(async () => {
    const request = ++sequence.current;
    try {
      const result = await apiGet("/market");
      if (request === sequence.current) {
        setData(result);
        setWarning("");
      }
    } catch {
      if (request === sequence.current)
        setWarning("Campus service unavailable. Retrying…");
    }
  }, []);
  useEffect(() => {
    refresh();
    const iv = setInterval(() => {
      if (!document.hidden) refresh();
    }, 6000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(iv);
      window.removeEventListener("focus", refresh);
      invalidate();
    };
  }, [refresh, invalidate]);
  const dispatch = useCallback(
    async (cmd) => {
      await remote(cmd);
      await refresh();
    },
    [refresh],
  );
  return data ? (
    <Marketplace
      user={user}
      data={data}
      warning={warning}
      dispatch={dispatch}
      onExit={onExit}
    />
  ) : (
    <div className="empty">
      {warning || "Loading listings…"}{" "}
      <button onClick={onExit}>Sign out</button>
    </div>
  );
}
