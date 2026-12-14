import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  signInWithEmailAndPassword as login,
  createUserWithEmailAndPassword as join,
  sendEmailVerification as verify,
} from "firebase/auth";
import Auth from "../Auth";
jest.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  sendEmailVerification: jest.fn(),
}));
const auth = {};
const fill = (name, value) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
const submit = () => fireEvent.submit(screen.getByLabelText("Password").form);
const register = () => {
  fireEvent.click(screen.getByText("Create an account"));
  fill("WIT email", "buyer@wit.edu");
  fill("Password", "Password123");
};
beforeEach(() => {
  jest.clearAllMocks();
  render(<Auth auth={auth} />);
});
test("opens sign-in by default", () =>
  expect(screen.getByRole("heading")).toHaveTextContent("Sign in"));
test.each(["outsider@wit.edu.invalid", "name@witXedu", "guest@test.com"])(
  "rejects %s",
  (email) => {
    fill("WIT email", email);
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent("@wit.edu");
    expect(login).not.toHaveBeenCalled();
  },
);
test("signs in with the verified domain", async () => {
  fill("WIT email", "student@WIT.edu");
  fill("Password", "example");
  submit();
  await waitFor(() =>
    expect(screen.getByText("Create an account")).toBeEnabled(),
  );
  expect(login).toHaveBeenCalledWith(auth, "student@WIT.edu", "example");
});
test("rejects mismatched passwords", () => {
  register();
  fill("Confirm password", "different");
  submit();
  expect(screen.getByRole("alert")).toHaveTextContent("do not match");
  expect(join).not.toHaveBeenCalled();
});
test("rejects short passwords", () => {
  register();
  fill("Password", "short");
  submit();
  expect(screen.getByRole("alert")).toHaveTextContent("eight");
});
test("sends verification after registration", async () => {
  const user = { uid: "a" };
  join.mockResolvedValueOnce({ user });
  register();
  fill("Confirm password", "Password123");
  submit();
  await waitFor(() => expect(verify).toHaveBeenCalledWith(user));
});
test("does not expose provider error details", async () => {
  login.mockRejectedValueOnce(new Error("private error"));
  fill("WIT email", "buyer@wit.edu");
  submit();
  expect(await screen.findByRole("alert")).not.toHaveTextContent("private");
});
