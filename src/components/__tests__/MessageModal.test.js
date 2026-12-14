import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { initialState, people, apply } from "@/lib/demo";
import { threads } from "@/lib/market";
import MessageModal from "../MessageModal";
const item = initialState().items[0];
function open(overrides = {}) {
  const props = {
    user: people[0],
    item,
    run: jest.fn().mockResolvedValue(true),
    afterSend: jest.fn(),
    ...overrides,
  };
  render(<MessageModal {...props} />);
  return props;
}
test("names seller and item", () => {
  open();
  expect(screen.getByRole("dialog")).toHaveAccessibleName(item.title);
  expect(screen.getByText(/Eli Ortiz/)).toBeVisible();
});
test("offers three quick replies and inserts one", () => {
  open();
  expect(screen.getAllByRole("button", { name: /\?/ })).toHaveLength(3);
  fireEvent.click(screen.getByText("Is the price flexible?"));
  expect(screen.getByLabelText("Message")).toHaveValue(
    "Is the price flexible?",
  );
});
test("sends buyer request to the seller", async () => {
  const { run, afterSend } = open();
  expect(screen.getByText("Send message")).toBeDisabled();
  fireEvent.click(screen.getByText("Can we meet today?"));
  fireEvent.click(screen.getByText("Send message"));
  await waitFor(() => expect(afterSend).toHaveBeenCalled());
  expect(run).toHaveBeenCalledWith(
    expect.objectContaining({
      type: "message",
      item: "lamp",
      recipient: "eli",
      body: "Can we meet today?",
    }),
  );
});
test("marks incoming messages read and binds seller reply to a buyer", async () => {
  const { messages } = apply(
    initialState(),
    people[0],
    { type: "message", recipient: "eli", body: "Hello", item: "lamp" },
    "first",
  );
  const thread = threads(messages, "eli")[0];
  const { run, afterSend } = open({ user: people[1], thread });
  expect(run).toHaveBeenCalledWith({ type: "read", ids: ["first"] });
  fireEvent.change(screen.getByLabelText("Message"), {
    target: { value: "Hi" },
  });
  fireEvent.click(screen.getByText("Send message"));
  await waitFor(() => expect(afterSend).toHaveBeenCalled());
  expect(run).toHaveBeenCalledWith({
    type: "message",
    recipient: "nora",
    item: "lamp",
    body: "Hi",
    replyTo: "first",
  });
});
