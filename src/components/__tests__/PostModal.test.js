import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PostModal, { preparePhoto } from "../PostModal";
function open() {
  const props = { run: jest.fn(), onClose: jest.fn() };
  render(<PostModal {...props} />);
  return props;
}
const fill = (name, value) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
function submit() {
  fill("Item title", "Desk");
  fill("Price ($)", "19.99");
  fill("Category", "Furniture");
  fill("Description", "Folding desk");
  fireEvent.click(screen.getByText("Post listing"));
}
test("required fields prevent empty posts", () => {
  const { run } = open();
  fireEvent.click(screen.getByText("Post listing"));
  expect(run).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Item title")).toBeInvalid();
});
test("closes without posting", () => {
  const { onClose, run } = open();
  fireEvent.click(screen.getByLabelText("Close"));
  expect(onClose).toHaveBeenCalled();
  expect(run).not.toHaveBeenCalled();
});
test("includes integer-safe decimal input and pickup defaults", async () => {
  const { run, onClose } = open();
  submit();
  await waitFor(() => expect(onClose).toHaveBeenCalledWith(true));
  expect(run).toHaveBeenCalledWith({
    type: "post",
    title: "Desk",
    category: "Furniture",
    description: "Folding desk",
    price: "19.99",
    location: "Library steps",
    images: [],
    condition: "Good",
  });
});
test("failed post preserves form data", async () => {
  const { run, onClose } = open();
  run.mockRejectedValueOnce(Error("Offline"));
  submit();
  expect(await screen.findByRole("alert")).toHaveTextContent("Offline");
  expect(screen.getByLabelText("Item title")).toHaveValue("Desk");
  expect(onClose).not.toHaveBeenCalled();
});
test("photo count is limited and resettable", () => {
  open();
  const input = screen.getByLabelText("Photos");
  const files = Array(6).fill(
    new File(["x"], "test.jpg", { type: "image/jpeg" }),
  );
  fireEvent.change(input, { target: { files } });
  expect(screen.getByRole("alert")).toHaveTextContent("five");
  fireEvent.change(input, { target: { files: files.slice(0, 1) } });
  expect(screen.getByText(/1\/5/)).toBeVisible();
  fireEvent.click(screen.getByText("Remove photos"));
  expect(screen.getByText(/0\/5/)).toBeVisible();
});
test.each([
  { type: "text/html", size: 2 },
  { type: "image/jpeg", size: 8000001 },
])("rejects unsuitable photo %#", (file) =>
  expect(preparePhoto(file)).rejects.toThrow("8 MB"),
);
