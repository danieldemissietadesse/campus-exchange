import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { initialState, people } from "@/lib/demo";
import Details from "../ListingDetailModal";
function open(owner = 0, item = initialState().items[0]) {
  const props = {
    item,
    user: people[owner],
    run: jest.fn().mockResolvedValue(true),
    onMessage: jest.fn(),
    onClose: jest.fn(),
  };
  render(<Details {...props} />);
  return props;
}
test("shows seller, description and price", () => {
  const { item } = open();
  expect(screen.getByRole("dialog")).toHaveTextContent("$24");
  expect(screen.getByText(item.description)).toBeVisible();
  expect(screen.getByText(item.seller)).toBeVisible();
});
test("buyers see a message button and cannot delete", () => {
  const { onMessage } = open();
  fireEvent.click(screen.getByText("Message seller"));
  expect(onMessage).toHaveBeenCalled();
  expect(screen.queryByText("Delete listing")).toBeNull();
});
test("can bookmark an item", () => {
  const { run } = open();
  fireEvent.click(screen.getByLabelText("Save Angle desk lamp"));
  expect(run).toHaveBeenCalledWith({ type: "save", item: "lamp", value: true });
});
test("sellers can mark sold and cannot contact themselves", () => {
  const { run } = open(1);
  expect(screen.queryByText("Message seller")).toBeNull();
  fireEvent.click(screen.getByText("Mark as sold"));
  expect(run).toHaveBeenCalledWith({ type: "sold", item: "lamp", value: true });
});
test("can cancel a deletion and confirm it later", async () => {
  const { run, onClose } = open(1);
  fireEvent.click(screen.getByText("Delete listing"));
  fireEvent.click(screen.getByText("Cancel"));
  expect(run).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Delete listing"));
  fireEvent.click(screen.getByText("Confirm deletion"));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(run).toHaveBeenCalledWith({ type: "delete", item: "lamp" });
});
test("sold items cannot be messaged", () => {
  open(0, { ...initialState().items[0], status: "sold" });
  expect(screen.getByText("Sold")).toBeDisabled();
});
