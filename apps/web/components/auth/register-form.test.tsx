import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithQueryClient } from "@/test/render";
import { RegisterForm } from "./register-form";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("sonner", () => ({
  toast: { error: mocks.toastError },
}));

const USER = {
  id: "0b6f8a5e-4c1d-4f0a-9d0e-4b3a2c1d5e6f",
  name: "Ada Lovelace",
  email: "ada@example.com",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Name"), "Ada Lovelace");
  await user.type(screen.getByLabelText("Email"), "ada@example.com");
  await user.type(screen.getByLabelText("Password"), "password123");
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("RegisterForm", () => {
  it("shows the required password error before submitting", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderWithQueryClient(<RegisterForm />);

    await fillValidForm(user);
    await user.clear(screen.getByLabelText("Password"));
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Password must be at least 8 characters."),
    ).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the duplicate-email error under the email field", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ code: "EMAIL_TAKEN" }, 422),
      ),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<RegisterForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("An account with this email already exists"),
    ).toBeVisible();

    const emailInput = screen.getByLabelText("Email");
    expect(emailInput).toHaveAttribute("aria-invalid", "true");
    expect(emailInput).toHaveAttribute("aria-describedby", "email-error");
    await waitFor(() => {
      expect(emailInput).toHaveFocus();
    });
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("creates the account, stores the session and goes to the dashboard", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ user: USER }, 201));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    const { queryClient } = renderWithQueryClient(<RegisterForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/dashboard");
    });
    expect(queryClient.getQueryData(["auth", "session"])).toEqual(USER);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/sign-up/email",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          name: "Ada Lovelace",
          email: "ada@example.com",
          password: "password123",
        }),
      }),
    );
  });

  it("keeps the form usable after a generic server error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ code: "SOMETHING_ELSE" }, 500),
      ),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<RegisterForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Something went wrong. Try again."),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Create account" }),
    ).toBeEnabled();
    expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
  });
});
