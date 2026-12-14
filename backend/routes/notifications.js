const { Router } = require("express");
const { markRead } = require("./messages");

// Derive unread notifications from incoming messages to avoid divergent state.
module.exports = function notifications(store) {
  const router = Router();
  router.get("/", async (req, res) => {
    const rows = await store.list("messages", "recipient", req.actor.uid);
    res.json(
      rows
        .filter((m) => !m.read)
        .map(({ id, listing, title, createdAt, senderName }) => ({
          id,
          listing,
          title,
          createdAt,
          senderName,
        })),
    );
  });
  router.patch("/:id/read", markRead(store));
  return router;
};
