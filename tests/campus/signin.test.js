const { test, expect } = require("@playwright/test");
const { provision } = require("../../backend/tests/provision");
const { randomUUID } = require("node:crypto");
const button = (page, name) => page.getByRole("button", { name, exact: true });
async function login(page, account) {
  await page.goto("/");
  await page.getByLabel("WIT email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await button(page, "Sign in").click();
}

test("two independent campus sessions exchange a real emulator-backed message", async ({
  page,
  browser,
}) => {
  const seller = await provision(false);
  const buyer = await provision(true);
  const listing = "Lamp " + randomUUID().slice(0, 8);
  await login(page, seller);
  await expect(button(page, "Check verification")).toBeVisible();
  await seller.verify();
  await button(page, "Check verification").click();
  await button(page, "List an item").click();
  await page.getByLabel("Item title").fill(listing);
  await page.getByLabel("Price ($)").fill("42");
  await page.getByRole("combobox", { name: "Category" }).selectOption("Other");
  await page.getByLabel("Description").fill("Working lamp");
  await button(page, "Post listing").click();
  await expect(button(page, "Open " + listing)).toBeVisible();
  const second = await browser.newPage();
  try {
    await login(second, buyer);
    await second.getByLabel("Search listings").fill(listing);
    await button(second, "Open " + listing).click();
    await button(second, "Message seller").click();
    await button(second, "Is this still available?").click();
    await button(second, "Send message").click();
    await expect(second.getByText("Message sent.")).toBeVisible();
    await page.bringToFront();
    await page
      .getByRole("button", { name: /Inbox.*1/ })
      .click({ timeout: 18000 });
    await page.getByRole("button", { name: new RegExp(listing) }).click();
    await expect(page.getByRole("dialog")).toContainText(
      "Is this still available?",
    );
    await button(page, "Close").click();
    await button(page, "My listings").click();
    await button(page, "Sign out").click();
    await expect(button(page, "Sign in")).toBeVisible();
  } finally {
    await second.close();
  }
});
