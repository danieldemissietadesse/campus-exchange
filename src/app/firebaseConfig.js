import { getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export async function init() {
  if (Object.values(config).some((v) => !v))
    throw new Error("Missing Firebase client configuration.");
  const first = !getApps().length;
  const auth = getAuth(first ? initializeApp(config) : getApps()[0]);
  if (first && process.env.NEXT_PUBLIC_AUTH_EMULATOR === "true")
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
  await setPersistence(auth, browserSessionPersistence);
  return auth;
}
