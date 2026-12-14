import { initialState, people, apply, project } from "../demo";
import { parsePrice, filterItems, threads, validateItem } from "../market";
const [buyer, seller] = people;
const initial = initialState();
const hello = {
  type: "message",
  recipient: seller.uid,
  item: "lamp",
  body: "Hello",
};
test.each([null, "", false, 1.234, "Infinity", -1, "0.001", "1e4", "100000"])(
  "rejects bad prices %#",
  (price) => expect(() => parsePrice(price)).toThrow(),
);
test.each([
  ["1.20", 120],
  [0, 0],
  ["99999.99", 9999999],
])("stores %s as cents", (price, cents) =>
  expect(parsePrice(price)).toBe(cents),
);
test("enforces combined photo budget", () => {
  const listing = {
    ...initial.items[0],
    price: 12,
    images: ["data:image/jpeg;base64," + "A".repeat(700000)],
  };
  expect(() => validateItem(listing, buyer, "a", 0)).toThrow(/large/);
});
test("filters case independently across fields, supports price limits, leaves input unchanged", () => {
  const matches = filterItems(initial.items, {
    q: "  LiBrary yellow ",
    max: 2400,
    min: 2350,
  });
  expect(matches.map((x) => x.id)).toEqual(["lamp"]);
  expect(initial.items).toHaveLength(10);
});
test("groups by participant and listing, newest thread first", () => {
  const first = apply(initial, buyer, hello, "msg1", 123);
  const state = apply(first, buyer, { ...hello, item: "camera" }, "msg2", 234);
  expect(threads(state.messages, "eli").map((g) => g.last.listing)).toEqual([
    "camera",
    "lamp",
  ]);
  expect(project(state, "third").messages).toEqual([]);
  expect(() => apply(state, buyer, { type: "read", ids: ["msg1"] })).toThrow(
    /recipient/,
  );
});
test.each(["sold", "delete"])("requires ownership for %s", (type) => {
  expect(() =>
    apply(initial, buyer, { type, item: "lamp", value: true }),
  ).toThrow(/seller/);
});
test("saves are idempotent and removed on deletion", () => {
  const save = { type: "save", item: "lamp", value: true };
  const next = apply(apply(initial, buyer, save), buyer, save);
  expect(project(next, buyer.uid).saved).toEqual(["lamp"]);
  expect(apply(next, seller, { type: "delete", item: "lamp" }).saves).toEqual(
    [],
  );
  expect(initial.saves).toEqual([]);
});
test("does not allow a seller to initiate unrelated contact", () => {
  expect(() => apply(initial, seller, { ...hello, recipient: "nora" })).toThrow(
    /reply/,
  );
});
test("rejects messages for sold inventory", () => {
  const sold = apply(initial, seller, {
    type: "sold",
    item: "lamp",
    value: true,
  });
  expect(() => apply(sold, buyer, hello)).toThrow(/sold/);
});
