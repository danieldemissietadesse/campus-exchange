import { fireEvent, render, screen } from "@testing-library/react";
import { initialState, people } from "@/lib/demo";
import ProfileSection from "../ProfileSection";
function open(overrides = {}) {
  const props = {
    user: people[0],
    items: initialState().items,
    saved: ["lamp"],
    dark: false,
    onTheme: jest.fn(),
    ...overrides,
  };
  render(<ProfileSection {...props} />);
  return props;
}
test("shows the current profile and active asking total", () => {
  open();
  expect(screen.getByText(/Nora Chen/)).toHaveTextContent(
    "4 active · $132 asking total · 1 saved",
  );
});
test("excludes sold listings from totals", () => {
  open({ items: initialState().items.map((x) => ({ ...x, status: "sold" })) });
  expect(screen.getByText(/Nora Chen/)).toHaveTextContent("0 active · $0");
});
test("shows the empty profile without sign out in demo mode", () => {
  open({ items: [], saved: [] });
  expect(screen.getByText(/Nora Chen/)).toHaveTextContent("0 saved");
  expect(screen.queryByText("Sign out")).toBeNull();
});
test("toggles theme", () => {
  const { onTheme } = open({ dark: true });
  fireEvent.click(screen.getByText("Light mode"));
  expect(onTheme).toHaveBeenCalled();
});
test("authenticated users can exit", () => {
  const onExit = jest.fn();
  open({ onExit });
  fireEvent.click(screen.getByText("Sign out"));
  expect(onExit).toHaveBeenCalled();
});
