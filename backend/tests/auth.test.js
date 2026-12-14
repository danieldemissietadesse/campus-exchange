const { setup } = require("./fixture");
test("health check is public", () =>
  setup().client.get("/api/health").expect(200, { ok: true }));
test("requests without a session have no access", () =>
  setup().client.get("/api/market").expect(401));
test.each(["invalid", "Bearer fake", "Basic abc", "Bearer test-token"])(
  "rejects %s",
  (header) =>
    setup().client.get("/api/market").set("Authorization", header).expect(401),
);
test.each(["unverified", "outsider"])("%s accounts have no access", (uid) =>
  setup().as(uid, "get", "/market").expect(403),
);
test("authorized marketplace responses are private", () =>
  setup()
    .as("buyer", "get", "/market")
    .expect("Cache-Control", /no-store/)
    .expect(200, { items: [], messages: [], saved: [] }));
test("disallows unrelated client origins", async () => {
  const r = await setup()
    .client.options("/api/listings")
    .set("Origin", "https://unrelated.example");
  expect(r.headers["access-control-allow-origin"]).toBeUndefined();
});
