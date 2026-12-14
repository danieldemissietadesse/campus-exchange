// Shared between the browser sandbox and Express. Prices enter as decimal USD,
// and all totals and comparisons use integer cents.
const categories = [
  "Textbooks",
  "Electronics",
  "Furniture",
  "Clothing",
  "Dorm supplies",
  "Other",
];
const conditions = ["Like new", "Good", "Well used"];
class MarketError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
function line(s, max, field) {
  if (typeof s !== "string" || !s.trim() || s.trim().length > max)
    throw new MarketError(field + " must contain 1 to " + max + " characters.");
  return s.trim();
}
function parsePrice(s) {
  if (
    !["number", "string"].includes(typeof s) ||
    !/^\d{1,5}(?:\.\d{1,2})?$/.test(String(s).trim())
  )
    throw new MarketError(
      "Enter a price from $0 to $99,999.99 with up to two decimal places.",
    );
  return Math.round(Number(s) * 100);
}
function dollars(cents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);
}
function validateItem(input, actor, id, now) {
  const { category, condition = "Good", images = [] } = input;
  if (!categories.includes(category))
    throw new MarketError("Choose a category.");
  if (!conditions.includes(condition))
    throw new MarketError("Choose a condition.");
  if (
    !Array.isArray(images) ||
    images.length > 5 ||
    images.some(
      (v) =>
        typeof v !== "string" ||
        !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v),
    )
  )
    throw new MarketError("Use up to five JPG, PNG or WebP images.");
  if (images.join("").length > 700000)
    throw new MarketError(
      "The photos are too large. Use fewer or smaller images.",
    );
  return {
    id,
    title: line(input.title, 80, "Title"),
    description: line(input.description, 1000, "Description"),
    cents: parsePrice(input.price),
    category,
    condition,
    images,
    location: line(input.location || "Library steps", 60, "Pickup spot"),
    createdAt: now,
    owner: actor.uid,
    seller: actor.name,
    status: "available",
  };
}
function mustFind(items, id) {
  const row = items.find((x) => x.id === id);
  if (!row) throw new MarketError("No longer available.", 404);
  return row;
}
function ownerOnly(item, uid) {
  if (item.owner !== uid)
    throw new MarketError("Only the seller can change this listing.", 403);
}
function makeMessage(item, actor, body, id, now, prior) {
  const recipient = body.recipient;
  if (!recipient || recipient === actor.uid)
    throw new MarketError("Choose a different participant.");
  if (actor.uid === item.owner) {
    if (
      !prior ||
      prior.sender !== recipient ||
      prior.recipient !== actor.uid ||
      prior.listing !== item.id
    )
      throw new MarketError(
        "You can only reply to a buyer who contacted you.",
        403,
      );
  } else if (recipient !== item.owner)
    throw new MarketError("Send this message to the seller.", 403);
  if (item.status === "sold")
    throw new MarketError("The item is already sold.", 409);
  return {
    id,
    listing: item.id,
    title: item.title,
    sender: actor.uid,
    senderName: actor.name,
    recipient,
    recipientName: actor.uid === item.owner ? prior.senderName : item.seller,
    body: line(body.body, 1200, "Message"),
    createdAt: now,
    read: false,
  };
}
function filterItems(
  rows,
  { category = "All", q = "", sort = "latest", min = 0, max = Infinity } = {},
) {
  const text = q.toLowerCase().trim().split(/\s+/);
  return rows
    .filter((x) => {
      const s = [x.title, x.description, x.category, x.location]
        .join(" ")
        .toLowerCase();
      return (
        x.cents >= min &&
        x.cents <= max &&
        (category === "All" || x.category === category) &&
        text.every((w) => s.includes(w))
      );
    })
    .sort(
      (a, b) =>
        (sort === "low"
          ? a.cents - b.cents
          : sort === "high"
            ? b.cents - a.cents
            : 0) ||
        b.createdAt - a.createdAt ||
        a.id.localeCompare(b.id),
    );
}
function threads(messages, uid) {
  const groups = new Map();
  for (const msg of [...messages].sort((a, b) => a.createdAt - b.createdAt)) {
    const other = msg.sender === uid ? msg.recipient : msg.sender;
    if (msg.sender !== uid && msg.recipient !== uid) continue;
    const id = JSON.stringify([msg.listing, other]);
    if (!groups.has(id))
      groups.set(id, { id, other, messages: [], unread: [] });
    const group = groups.get(id);
    group.messages.push(msg);
    group.last = msg;
    group.name = msg.sender === uid ? msg.recipientName : msg.senderName;
    if (!msg.read && msg.recipient === uid) group.unread.push(msg.id);
  }
  return [...groups.values()].sort(
    (a, b) => b.last.createdAt - a.last.createdAt,
  );
}
module.exports = {
  categories,
  conditions,
  MarketError,
  validateItem,
  parsePrice,
  dollars,
  ownerOnly,
  makeMessage,
  mustFind,
  filterItems,
  threads,
};
