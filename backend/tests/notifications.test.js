const { setup } = require("./fixture");
test("notifications track incoming unread messages and acknowledge idempotently", async () => {
  const { as, sell, send } = setup();
  const { id } = await sell();
  const row = (await send(id).expect(201)).body;
  const url = "/notifications";
  await as("buyer", "get", url).expect(200, []);
  const { body } = await as("seller", "get", url).expect(200);
  expect(body).toHaveLength(1);
  expect(body[0]).toMatchObject({ listing: id, id: row.id });
  const read = url + "/" + row.id + "/read";
  await as("visitor", "patch", read).expect(403);
  await as("seller", "patch", read).expect(200);
  await as("seller", "patch", read).expect(200);
  await as("seller", "get", url).expect(200, []);
});
test("missing notification returns 404", () =>
  setup().as("buyer", "patch", "/notifications/unknown/read").expect(404));
