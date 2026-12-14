import { render, screen, fireEvent } from "@testing-library/react";
import { initialState, people, apply } from "@/lib/demo";
import { threads } from "@/lib/market";
import MessagesList from "../MessagesList";
const { messages } = apply(
  initialState(),
  people[0],
  { type: "message", recipient: "eli", body: "Hi", item: "lamp" },
  "first",
);
test("explains the empty inbox", () => {
  render(<MessagesList groups={[]} />);
  expect(screen.getByText("Inbox")).toBeVisible();
  expect(screen.getByText(/No messages yet/)).toBeVisible();
});
test("recipient sees unread count and sender name", () => {
  render(<MessagesList groups={threads(messages, "eli")} />);
  expect(screen.getByText("1 new")).toBeVisible();
  expect(screen.getByText(/Nora Chen/)).toBeVisible();
});
test("sender sees the conversation without a badge", () => {
  render(<MessagesList groups={threads(messages, "nora")} />);
  expect(screen.getByText("1 conversation")).toBeVisible();
  expect(screen.queryByText("1 new")).toBeNull();
});
test("opens the selected conversation", () => {
  const groups = threads(messages, "eli"),
    onSelect = jest.fn();
  render(<MessagesList groups={groups} onSelect={onSelect} />);
  fireEvent.click(screen.getByText("Angle desk lamp"));
  expect(onSelect).toHaveBeenCalledWith(groups[0]);
});
