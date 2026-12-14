import {
  validateItem,
  makeMessage,
  mustFind,
  ownerOnly,
  MarketError,
} from "./market";

export const people = [
  { uid: "nora", name: "Nora Chen" },
  { uid: "eli", name: "Eli Ortiz" },
];
const seed = [
  [
    "lamp",
    "Angle desk lamp",
    24,
    "Dorm supplies",
    1,
    "A warm yellow reading light with an adjustable arm. Includes the LED bulb.",
    "Library steps",
  ],
  [
    "camera",
    "35mm film camera",
    95,
    "Electronics",
    1,
    "Compact point and shoot with a working flash. Includes a wrist strap. Bring your own film.",
    "Student center",
  ],
  [
    "chair",
    "Bentwood chair",
    36,
    "Furniture",
    0,
    "Light birch frame with a padded seat. A small scuff on the back leg.",
    "Residence hall",
  ],
  [
    "books",
    "Design studio books",
    18,
    "Textbooks",
    1,
    "Three design fundamentals books. A few pencil notes, all pages intact.",
    "Design building",
  ],
  [
    "headphones",
    "Studio headphones",
    58,
    "Electronics",
    0,
    "Over-ear headphones with a detachable 3.5 mm cable and clean ear pads.",
    "Library steps",
  ],
  [
    "bag",
    "Canvas backpack",
    22,
    "Clothing",
    1,
    "Cotton canvas day pack. Fits a 13-inch laptop, with an internal sleeve and front pocket.",
    "Student center",
  ],
  [
    "clock",
    "Analog alarm clock",
    9,
    "Dorm supplies",
    1,
    "Quiet movement and a gentle alarm. Takes one AA battery.",
    "Library steps",
  ],
  [
    "speaker",
    "Portable speaker",
    32,
    "Electronics",
    0,
    "Small Bluetooth speaker with a braided carry loop and charging cord.",
    "Design building",
  ],
  [
    "notebook",
    "Graph paper notebook",
    0,
    "Other",
    1,
    "New graph paper notebook, 100 pages. Free to a student who needs it.",
    "Library steps",
  ],
  [
    "mug",
    "Enamel camp mug",
    6,
    "Dorm supplies",
    0,
    "Speckled enamel, 12 oz. No chips or cracks.",
    "Student center",
  ],
];
export function initialState(now = Date.now()) {
  return {
    items: seed.map(
      ([art, title, price, category, owner, description, location], i) => ({
        ...validateItem(
          {
            title,
            price,
            category,
            description,
            location,
            condition: i % 3 ? "Good" : "Like new",
          },
          people[owner],
          art,
          now - i * 3600000,
        ),
        art,
      }),
    ),
    saves: [],
    messages: [],
  };
}
export function project(state, uid) {
  return {
    items: state.items,
    saved: state.saves.filter((s) => s.uid === uid).map((s) => s.item),
    messages: state.messages.filter(
      (m) => m.sender === uid || m.recipient === uid,
    ),
  };
}
export function apply(
  state,
  actor,
  cmd,
  id = crypto.randomUUID(),
  now = Date.now(),
) {
  const { items, messages, saves } = state,
    uid = actor.uid;
  if (cmd.type === "post")
    return { ...state, items: [validateItem(cmd, actor, id, now), ...items] };
  if (cmd.type === "read") {
    const selected = cmd.ids.map((x) => mustFind(messages, x));
    if (selected.some((m) => m.recipient !== uid))
      throw new MarketError(
        "Only the recipient may mark a message as read.",
        403,
      );
    return {
      ...state,
      messages: messages.map((m) =>
        selected.includes(m) ? { ...m, read: true } : m,
      ),
    };
  }
  const item = mustFind(items, cmd.item);
  if (cmd.type === "message")
    return {
      ...state,
      messages: [
        ...messages,
        makeMessage(
          item,
          actor,
          cmd,
          id,
          now,
          messages.find((m) => m.id === cmd.replyTo),
        ),
      ],
    };
  if (cmd.type === "save") {
    const next = saves.filter((s) => s.uid !== uid || s.item !== item.id);
    if (cmd.value) next.push({ uid, item: item.id });
    return { ...state, saves: next };
  }
  ownerOnly(item, uid);
  if (cmd.type === "delete")
    return {
      ...state,
      items: items.filter((x) => x !== item),
      saves: saves.filter((s) => s.item !== item.id),
    };
  if (cmd.type === "sold")
    return {
      ...state,
      items: items.map((x) =>
        x === item ? { ...x, status: cmd.value ? "sold" : "available" } : x,
      ),
    };
  throw new MarketError("Unsupported operation.");
}
