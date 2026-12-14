const { Router } = require("express");
const { randomUUID, createHash } = require("node:crypto");
const multer = require("multer");
const {
  validateItem,
  ownerOnly,
  MarketError,
} = require("../../src/lib/market");
const { requireRow } = require("../store");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 5, fields: 12, fieldSize: 8192, fileSize: 525000 },
}).array("images", 5);
const saveId = (uid, item) =>
  createHash("sha256")
    .update(JSON.stringify([uid, item]))
    .digest("hex");

module.exports = function listings(store) {
  const router = Router();
  router.get("/", async (req, res) => res.json(await store.list("listings")));
  router.post("/", upload, async (req, res) => {
    const data = { ...req.body };
    if (req.files?.length)
      data.images = req.files.map(
        (file) =>
          "data:" + file.mimetype + ";base64," + file.buffer.toString("base64"),
      );
    const item = validateItem(data, req.actor, randomUUID(), Date.now());
    await store.transaction(async (tx) => tx.put("listings", item));
    res.status(201).json(item);
  });
  router.patch("/:id", async (req, res) => {
    const { sold } = req.body || {};
    if (typeof sold !== "boolean")
      throw new MarketError("Specify the sold status.");
    const updated = await store.transaction(async (tx) => {
      const item = await requireRow(tx, "listings", req.params.id);
      ownerOnly(item, req.actor.uid);
      const next = { ...item, status: sold ? "sold" : "available" };
      tx.put("listings", next);
      return next;
    });
    res.json(updated);
  });
  router.delete("/:id", async (req, res) => {
    await store.transaction(async (tx) => {
      const item = await requireRow(tx, "listings", req.params.id);
      ownerOnly(item, req.actor.uid);
      tx.remove("listings", item.id);
    });
    res.json({ deleted: true });
  });
  function save(value) {
    return async (req, res) => {
      const uid = req.actor.uid,
        item = req.params.id,
        id = saveId(uid, item);
      await store.transaction(async (tx) => {
        if (!value) {
          tx.remove("saved", id);
          return;
        }
        await requireRow(tx, "listings", item);
        tx.put("saved", { uid, item, id });
      });
      res.json({ saved: value });
    };
  }
  router.post("/:id/save", save(true));
  router.delete("/:id/save", save(false));
  return router;
};
