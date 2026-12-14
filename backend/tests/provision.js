// All test identities belong to the ephemeral local Auth emulator.
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { randomUUID } = require("node:crypto");
const app = initializeApp({ projectId: "demo-campus-exchange" });
const auth = getAuth(app);
async function provision(verified) {
  const email = randomUUID() + "@wit.edu",
    password = randomUUID();
  const { uid } = await auth.createUser({
    email,
    password,
    emailVerified: verified,
  });
  return {
    email,
    password,
    verify: () => auth.updateUser(uid, { emailVerified: true }),
  };
}
module.exports = { provision };
