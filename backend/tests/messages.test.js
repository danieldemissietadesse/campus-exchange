const { setup } = require("./fixture");
test("only participants see conversation, seller can reply", async () => {
  const { sell, as, snapshot, send } = setup();
  const { id } = await sell();
  const first = (await send(id, { sender: "someone else" }).expect(201)).body;
  expect(first.sender).toBe("buyer");
  const second = (
    await as("seller", "post", "/messages")
      .send({ item: id, recipient: "buyer", body: "Yes!", replyTo: first.id })
      .expect(201)
  ).body;
  expect(second.recipientName).toBe("buyer");
  for (const actor of ["buyer", "seller"])
    expect((await snapshot(actor)).messages).toEqual([first, second]);
  await as("visitor", "get", "/messages").expect(200, []);
  await as("seller", "patch", "/messages/" + second.id + "/read").expect(403);
  await as("buyer", "patch", "/messages/" + second.id + "/read").expect(200);
  expect((await snapshot("buyer")).messages[1].read).toBe(true);
});
test("rejects unrelated threads, self messages, empty text and impersonation", async () => {
  const { sell, as, send } = setup();
  const { id } = await sell();
  await send(id, { recipient: "visitor" }).expect(403);
  await send(id, { recipient: "buyer" }).expect(400);
  await send(id, { body: " " }).expect(400);
  const first = (await send(id).expect(201)).body;
  const fake = {
    recipient: "buyer",
    body: "Wrong thread",
    item: (await sell()).id,
    replyTo: first.id,
  };
  await as("seller", "post", "/messages").send(fake).expect(403);
  await as("seller", "post", "/messages")
    .send({ ...fake, item: id, recipient: "visitor" })
    .expect(403);
});
test("old conversations persist without allowing new messages after a sale or deletion", async () => {
  const { sell, as, snapshot, send } = setup();
  const { id } = await sell();
  await send(id).expect(201);
  await as("seller", "patch", "/listings/" + id)
    .send({ sold: true })
    .expect(200);
  await send(id).expect(409);
  await as("seller", "delete", "/listings/" + id).expect(200);
  await send(id).expect(404);
  expect((await snapshot("buyer")).messages).toHaveLength(1);
});
