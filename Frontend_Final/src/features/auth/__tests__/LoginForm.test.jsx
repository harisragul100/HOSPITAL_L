import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import LoginForm from "../LoginForm";

const loginMock = vi.fn();
const navigateMock = vi.fn();

vi.mock("@/hooks/useAuth", () => ({
  default: () => ({ login: loginMock }),
}));

vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigateMock,
}));

const renderForm = () =>
  render(
    <MemoryRouter>
      <LoginForm />
    </MemoryRouter>
  );

describe("LoginForm", () => {
  beforeEach(() => {
    loginMock.mockReset();
    navigateMock.mockReset();
  });

  it("shows a single login form with no role tabs", () => {
    renderForm();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.queryByText(/^doctor$/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /create an account/i })).toHaveAttribute("href", "/register");
  });

  it("shows an error for an invalid email and does not call login", async () => {
    renderForm();
    // "user@host" passes the browser's own email check but fails the app's isEmail() rule
    await userEvent.type(screen.getByLabelText(/email/i), "user@host");
    await userEvent.type(screen.getByLabelText(/password/i), "secret123");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("shows an error when the password is empty", async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText(/enter your password/i)).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it.each([
    ["patient", "/patient"],
    ["doctor", "/doctor"],
    ["admin", "/admin"],
  ])("sends a %s to %s after login, based on the role the server returns", async (role, path) => {
    loginMock.mockResolvedValue({ role });
    renderForm();
    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "secret123");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith(path, { replace: true }));
    expect(loginMock).toHaveBeenCalledWith("user@example.com", "secret123");
  });

  it("shows the server error message when login fails", async () => {
    loginMock.mockRejectedValue(new Error("Invalid email or password"));
    renderForm();
    await userEvent.type(screen.getByLabelText(/email/i), "user@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "wrongpass");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
