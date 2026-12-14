const { setup, item } = require("./fixture");
test("the verified actor owns the listing and records cents", async () => {
  const { sell, as } = setup();
  const listing = await sell({
    ...item,
    owner: "buyer",
    status: "sold",
    seller: "other",
  });
  expect(listing).toMatchObject({
    owner: "seller",
    seller: "seller",
    cents: 2599,
    status: "available",
  });
  await as("buyer", "get", "/listings").expect(200, [listing]);
});
test.each([
  {},
  { ...item, title: " " },
  { ...item, price: "not a number" },
  { ...item, price: 0.123 },
  { ...item, category: "Invalid" },
  { ...item, images: ["https://example.com"] },
])("rejects invalid listing %#", (data) =>
  setup().as("buyer", "post", "/listings").send(data).expect(400),
);
test("supports uploads with an encoded size budget", async () => {
  const { body } = await setup()
    .as("seller", "post", "/listings")
    .field(item)
    .attach(
      "images",
      Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        "base64",
      ),
      "photo.png",
    )
    .expect(201);
  expect(body.images[0]).toMatch(/^data:image\/png;base64,/);
});
test("rejects oversize multipart files", () =>
  setup()
    .as("seller", "post", "/listings")
    .field(item)
    .attach("images", Buffer.alloc(530000), "photo.png")
    .expect(413));
test("saves are private and idempotent under duplicate requests", async () => {
  const { sell, as, snapshot } = setup();
  const { id } = await sell();
  const url = "/listings/" + id + "/save";
  await Promise.all([1, 2].map(() => as("buyer", "post", url).expect(200)));
  expect((await snapshot("seller")).saved).toEqual([]);
  expect((await snapshot("buyer")).saved).toEqual([id]);
  await as("buyer", "delete", url).expect(200);
  expect((await snapshot("buyer")).saved).toEqual([]);
});
test("only seller can sell, relist or withdraw", async () => {
  const { sell, as, snapshot } = setup();
  const { id } = await sell();
  const url = "/listings/" + id;
  await as("buyer", "post", url + "/save").expect(200);
  await as("buyer", "delete", url).expect(403);
  await as("buyer", "patch", url).send({ sold: true }).expect(403);
  await as("seller", "patch", url).send({ sold: "false" }).expect(400);
  await as("seller", "patch", url).send({ sold: true }).expect(200);
  expect((await snapshot("buyer")).items[0].status).toBe("sold");
  await as("seller", "patch", url).send({ sold: false }).expect(200);
  expect((await snapshot("buyer")).items[0].status).toBe("available");
  await as("seller", "delete", url).expect(200);
  expect(await snapshot("buyer")).toEqual({
    items: [],
    saved: [],
    messages: [],
  });
  await as("buyer", "post", url + "/save").expect(404);
});
