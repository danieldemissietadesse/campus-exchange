import { render, screen, fireEvent } from "@testing-library/react";
import HomePage from "../page";

const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
beforeEach(() => render(<HomePage />));
test("opens without credentials and labels the demo", () => {
  expect(screen.getByText(/Nora Chen/)).toBeVisible();
  expect(screen.getAllByRole("article")).toHaveLength(8);
});
test("switches personas and scopes their listings and saved state", async () => {
  click("Save Angle desk lamp");
  click("Saved");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  click("Switch to Eli");
  click("Saved");
  expect(screen.getByText("No saved items")).toBeVisible();
  click("My listings");
  expect(screen.getByText("Angle desk lamp")).toBeVisible();
  expect(screen.queryByText("Bentwood chair")).not.toBeInTheDocument();
});
test("can filter to empty and recover", () => {
  click("Furniture");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  fireEvent.change(screen.getByLabelText("Search listings"), {
    target: { value: "speaker" },
  });
  expect(screen.getByText("No matches")).toBeVisible();
  click("Clear filters");
  expect(screen.getAllByRole("article")).toHaveLength(8);
});
test("price sort includes a free option", () => {
  fireEvent.change(screen.getByLabelText("Sort listings"), {
    target: { value: "low" },
  });
  expect(screen.getAllByRole("article")[0]).toHaveTextContent("Free");
});
test("dark mode persists and can be disabled", () => {
  click("Dark mode");
  expect(localStorage.getItem("ce-dark")).toBe("true");
  expect(document.documentElement).toHaveClass("dark");
  click("Light mode");
  expect(document.documentElement).not.toHaveClass("dark");
});
test("reset requires confirmation and restores samples", () => {
  click("Save Angle desk lamp");
  click("Reset demo");
  click("Close");
  click("Saved");
  expect(screen.getByText("Angle desk lamp")).toBeVisible();
  click("Reset demo");
  click("Reset sample data");
  click("Saved");
  expect(screen.getByText("No saved items")).toBeVisible();
});
