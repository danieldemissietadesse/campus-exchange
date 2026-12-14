const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const { MulterError } = require("multer");
const { MarketError } = require("../src/lib/market");
const { firestoreStore } = require("./store");
const auth = require("./middleware/auth");
const listings = require("./routes/listings");
const { messages, inbox } = require("./routes/messages");
const notifications = require("./routes/notifications");

function createApp({ store, verify, origin = "http://localhost:3000" }) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: origin.split(",").map((s) => s.trim()) }));
  app.get("/api/health", (_, res) => res.json({ ok: true }));
  app.use(
    "/api",
    rateLimit({
      windowMs: 60000,
      limit: 180,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many requests. Try again shortly." },
    }),
    auth(verify),
    express.json({ limit: "750kb" }),
    (req, res, next) => {
      res.set("Cache-Control", "private, no-store");
      next();
    },
  );
  app.get("/api/market", async (req, res) => {
    const { uid } = req.actor;
    const [items, messages, saves] = await Promise.all([
      store.list("listings"),
      inbox(store, uid),
      store.list("saved", "uid", uid),
    ]);
    const existing = new Set(items.map((i) => i.id));
    res.json({
      items,
      messages,
      saved: saves.map((row) => row.item).filter((id) => existing.has(id)),
    });
  });
  app.use("/api/listings", listings(store));
  app.use("/api/messages", messages(store));
  app.use("/api/notifications", notifications(store));
  app.use((req, res) => res.status(404).json({ error: "Not found." }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof MarketError)
      return res.status(err.status).json({ error: err.message });
    if (err instanceof MulterError || err.status === 413)
      return res
        .status(413)
        .json({ error: "Check your upload size and file count." });
    if (err.status === 400 || err instanceof URIError)
      return res.status(400).json({ error: "Invalid request." });
    console.error("Campus request failed", err.code || err.name);
    res.status(500).json({ error: "Marketplace unavailable. Try again." });
  });
  return app;
}
if (require.main === module) {
  const { initializeApp } = require("firebase-admin/app");
  const { getAuth } = require("firebase-admin/auth");
  const { getFirestore } = require("firebase-admin/firestore");
  const projectId = process.env.GCLOUD_PROJECT;
  if (!projectId)
    throw new Error("Set GCLOUD_PROJECT before starting the campus API.");
  const firebase = initializeApp({ projectId });
  const app = createApp({
    store: firestoreStore(getFirestore(firebase)),
    verify: (token) => getAuth(firebase).verifyIdToken(token, true),
    origin: process.env.CLIENT_ORIGIN,
  });
  app.listen(
    Number(process.env.PORT || 5001),
    process.env.HOST || "127.0.0.1",
    () => console.log("Campus API ready"),
  );
}
module.exports = { createApp };
