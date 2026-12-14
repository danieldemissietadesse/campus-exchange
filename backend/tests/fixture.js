const request = require("supertest");
const { randomUUID } = require("node:crypto");
const { createApp } = require("../server");
const { safeKey, firestoreStore } = require("../store");

// Execute the same suite with either a fresh transactional in-memory store
// or isolated collections in a loopback Firestore emulator.
function inMemory() {
  let state = new Map();
  let chain = Promise.resolve();
  return {
    async list(t, field, value) {
      return [...state.values()]
        .filter((r) => r.t === t && (!field || r.row[field] === value))
        .map((r) => r.row);
    },
    transaction(fn) {
      const run = chain.then(async () => {
        const staged = new Map(state);
        const result = await fn({
          async get(t, id) {
            return staged.get(t + "/" + safeKey(id))?.row;
          },
          put(t, row) {
            staged.set(t + "/" + safeKey(row.id), { t, row });
          },
          remove(t, id) {
            staged.delete(t + "/" + safeKey(id));
          },
        });
        state = staged;
        return result;
      });
      chain = run.catch(() => {});
      return run;
    },
  };
}
let db, app;
if (process.env.FIRESTORE_EMULATOR_HOST) {
  if (!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST))
    throw Error("Tests require a loopback emulator.");
  const { initializeApp, deleteApp } = require("firebase-admin/app");
  app = initializeApp({ projectId: "demo-campus-exchange" });
  db = require("firebase-admin/firestore").getFirestore(app);
  afterAll(async () => {
    await db.terminate();
    await deleteApp(app);
  });
}
const item = {
  title: "Shoes",
  description: "Size nine",
  category: "Clothing",
  price: "25.99",
};
const verify = async (token) => {
  if (!["buyer", "seller", "visitor", "outsider", "unverified"].includes(token))
    throw Error();
  return {
    uid: token,
    email: token + "@" + (token === "outsider" ? "other.edu" : "wit.edu"),
    email_verified: token !== "unverified",
  };
};
function setup() {
  const store = db
    ? firestoreStore(db, "test_" + randomUUID() + "_")
    : inMemory();
  const client = request(createApp({ store, verify }));
  const as = (actor, method, path) =>
    client[method]("/api" + path).set("Authorization", "Bearer " + actor);
  const sell = async (data = item) =>
    (await as("seller", "post", "/listings").send(data).expect(201)).body;
  const send = (id, data = {}) =>
    as("buyer", "post", "/messages").send({
      item: id,
      recipient: "seller",
      body: "Still available?",
      ...data,
    });
  const snapshot = async (actor) =>
    (await as(actor, "get", "/market").expect(200)).body;
  return { client, as, sell, send, snapshot };
}
module.exports = { setup, item };
