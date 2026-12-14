import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { sendEmailVerification, reload } from "firebase/auth";
import VerificationPage from "../VerificationPage";
jest.mock("firebase/auth", () => ({
  sendEmailVerification: jest.fn(),
  reload: jest.fn(),
}));
function open(verified = false) {
  const user = {
    email: "test@wit.edu",
    emailVerified: verified,
    getIdToken: jest.fn(),
  };
  const onVerified = jest.fn(),
    onExit = jest.fn();
  render(
    <VerificationPage user={user} onVerified={onVerified} onExit={onExit} />,
  );
  return { user, onVerified, onExit };
}
test("test addresses require verification", async () => {
  const { onVerified } = open();
  expect(screen.getByText(/test@wit.edu/)).toBeVisible();
  fireEvent.click(screen.getByText("Check verification"));
  expect(await screen.findByText(/Waiting/)).toBeVisible();
  expect(onVerified).not.toHaveBeenCalled();
});
test("refreshes the verified token before continuing", async () => {
  const { user, onVerified } = open(true);
  fireEvent.click(screen.getByText("Check verification"));
  await waitFor(() => expect(onVerified).toHaveBeenCalled());
  expect(user.getIdToken).toHaveBeenCalledWith(true);
});
test("resends through the current account", async () => {
  const { user } = open();
  fireEvent.click(screen.getByText("Resend email"));
  expect(await screen.findByText(/Email sent/)).toBeVisible();
  expect(sendEmailVerification).toHaveBeenCalledWith(user);
});
test("verification failure stays recoverable", async () => {
  reload.mockRejectedValueOnce(Error());
  const { onExit } = open();
  fireEvent.click(screen.getByText("Check verification"));
  expect(await screen.findByText(/Unable to verify/)).toBeVisible();
  fireEvent.click(screen.getByText("Sign out"));
  expect(onExit).toHaveBeenCalled();
});
