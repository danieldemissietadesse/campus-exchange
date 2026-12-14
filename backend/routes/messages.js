const { Router } = require("express");
const { randomUUID } = require("node:crypto");
const { makeMessage, MarketError } = require("../../src/lib/market");
const { requireRow } = require("../store");
async function inbox(store, uid) {
  const [sent, received] = await Promise.all([
    store.list("messages", "sender", uid),
    store.list("messages", "recipient", uid),
  ]);
  return [...sent, ...received].sort((a, b) => a.createdAt - b.createdAt);
}
function markRead(store) {
  return async (req, res) => {
    await store.transaction(async (tx) => {
      const row = await requireRow(tx, "messages", req.params.id);
      if (row.recipient !== req.actor.uid)
        throw new MarketError("Only the recipient can mark this read.", 403);
      tx.put("messages", { ...row, read: true });
    });
    res.json({ read: true });
  };
}
function messages(store) {
  const router = Router();
  router.get("/", async (req, res) =>
    res.json(await inbox(store, req.actor.uid)),
  );
  router.post("/", async (req, res) => {
    const input = req.body || {};
    const id = randomUUID(),
      now = Date.now();
    const message = await store.transaction(async (tx) => {
      const item = await requireRow(tx, "listings", input.item);
      const prior = input.replyTo
        ? await tx.get("messages", input.replyTo)
        : undefined;
      const row = makeMessage(item, req.actor, input, id, now, prior);
      tx.put("messages", row);
      return row;
    });
    res.status(201).json(message);
  });
  router.patch("/:id/read", markRead(store));
  return router;
}
module.exports = { messages, inbox, markRead };
