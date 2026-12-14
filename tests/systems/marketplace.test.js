const { test, expect } = require("@playwright/test");
const button = (el, name) =>
  el.getByRole("button", { name, exact: typeof name === "string" });
const click = (el, name) => button(el, name).click();
const field = (el, name) => el.getByLabel(name, { exact: true });

test.beforeEach(async ({ page, baseURL }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL) && !r.url().startsWith("data:"))
      errors.push(r.url());
  });
  page.errors = errors;
  await page.goto("./");
  await expect(button(page, "Reset demo")).toBeAttached();
  await expect(button(page, "Open Angle desk lamp")).toBeVisible();
  expect(
    await page
      .locator(".cats button")
      .evaluateAll((buttons) =>
        buttons.every((b) => b.scrollWidth <= b.clientWidth),
      ),
  ).toBe(true);
});
test.afterEach(async ({ page }) => {
  expect(page.errors).toEqual([]);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
});
test("search, category, price, paging and a saved item survive their intended lifetimes", async ({
  page,
}, info) => {
  await page.evaluate(() => document.fonts.ready);
  if (process.env.PREVIEW_DIR)
    await page.screenshot({
      path: process.env.PREVIEW_DIR + "/" + info.project.name + ".png",
    });
  const cards = page.locator("article");
  await expect(cards).toHaveCount(8);
  await click(page, /Show more/);
  await expect(cards).toHaveCount(10);
  await click(page, "Electronics");
  await expect(cards).toHaveCount(3);
  await field(page, "Sort listings").selectOption("low");
  await expect(cards.first()).toContainText("Portable speaker");
  await field(page, "Search listings").fill("film camera");
  await expect(cards).toHaveCount(1);
  await click(page, "Save 35mm film camera");
  await field(page, "Search listings").fill("mug");
  await click(page, "Clear filters");
  await click(page, "Dark mode");
  await page.reload();
  await expect(button(page, "Light mode")).toBeVisible();
  await click(page, "Saved");
  await expect(cards).toHaveCount(1);
  await click(page, "Unsave 35mm film camera");
  await expect(page.getByText("No saved items")).toBeVisible();
});
test("buyer and seller can exchange private messages, read and reset", async ({
  page,
}) => {
  await click(page, "Open Angle desk lamp");
  await click(page, "Message seller");
  await click(page, "Can we meet today?");
  await click(page, "Send message");
  await expect(page.getByText("Message sent.", { exact: false })).toBeVisible();
  await click(page, "Switch to Eli");
  await click(page, /Inbox.*1/);
  await click(page, /Angle desk lamp.*Nora Chen/);
  await field(page, "Message").fill("Yes, library steps at noon.");
  await click(page, "Send message");
  await click(page, "Switch to Nora");
  await click(page, /Inbox.*1/);
  await click(page, /Angle desk lamp.*Eli Ortiz/);
  await expect(page.getByRole("dialog")).toContainText(
    "Yes, library steps at noon.",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await click(page, "Reset demo");
  await click(page, "Reset sample data");
  await click(page, "Inbox");
  await expect(page.getByText(/No messages yet/)).toBeVisible();
});
test("post two photos, view as the buyer, sell, relist and delete", async ({
  page,
}) => {
  await click(page, "List an item");
  const dialog = page.getByRole("dialog");
  await field(dialog, "Item title").fill("Drawing board");
  await field(dialog, "Price ($)").fill("26.45");
  await dialog
    .getByRole("combobox", { name: "Category" })
    .selectOption("Other");
  await field(dialog, "Description").fill("Excellent condition.");
  const buffer = await page.evaluate(
    () => document.createElement("canvas").toDataURL().split(",")[1],
  );
  const file = {
    name: "test.png",
    mimeType: "image/png",
    buffer: Buffer.from(buffer, "base64"),
  };
  await field(dialog, "Photos").setInputFiles([file, file]);
  await click(dialog, "Post listing");
  await expect(page.getByText("Listing posted.")).toBeVisible();
  await click(page, "Switch to Eli");
  await click(page, "Open Drawing board");
  await expect(dialog).toContainText("$26.45");
  await expect(dialog.getByRole("img")).toBeVisible();
  await click(dialog, "Next photo");
  await expect(dialog).toContainText("2/2");
  await click(dialog, "Save Drawing board");
  await click(dialog, "Close");
  await click(page, "Switch to Nora");
  await click(page, "Open Drawing board");
  await click(dialog, "Mark as sold");
  await click(dialog, "Close");
  await expect(button(page, "Open Drawing board")).toHaveCount(0);
  await click(page, "My listings");
  await click(page, "Open Drawing board");
  await click(dialog, "Relist item");
  await click(dialog, "Delete listing");
  await click(dialog, "Confirm deletion");
  await click(page, "Switch to Eli");
  await click(page, "Saved");
  await expect(page.getByText("No saved items")).toBeVisible();
});

test("unavailable storage leaves a usable session and a visible warning", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Unavailable");
      },
    }),
  );
  await page.reload();
  await expect(page.getByText(/Storage unavailable/)).toBeVisible();
  await click(page, "Save Angle desk lamp");
  await click(page, "Saved");
  await expect(page.locator("article")).toHaveCount(1);
});
