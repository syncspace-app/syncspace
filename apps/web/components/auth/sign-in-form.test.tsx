import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithQueryClient } from "@/test/render";
import { SignInForm } from "./sign-in-form";
import { SlowRequestNotice } from "./slow-request-notice";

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

function jsonResponse(body: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("SignInForm", () => {
  it("shows inline validation errors before submitting", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm />);

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Enter your email address.")).toBeVisible();
    expect(await screen.findByText("Enter your password.")).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not reject a short password client-side", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ code: "INVALID_CREDENTIALS" }, 401),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  it("toggles password visibility with an accessible control", async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm />);

    const password = screen.getByLabelText("Password");
    const toggle = screen.getByRole("button", { name: "Show password" });

    expect(password).toHaveAttribute("type", "password");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveAttribute("aria-controls", "password");

    await user.click(toggle);

    expect(password).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("submits, stores the session and redirects to the requested path", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ user: USER }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    const { queryClient } = renderWithQueryClient(
      <SignInForm redirectTo="/documents/1?tab=comments" />,
    );

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith(
        "/documents/1?tab=comments",
      );
    });
    expect(queryClient.getQueryData(["auth", "session"])).toEqual(USER);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/sign-in/email",
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        body: JSON.stringify({
          email: "ada@example.com",
          password: "password123",
        }),
      }),
    );
  });

  it("ignores an external redirect target", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ user: USER })),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm redirectTo="https://evil.example" />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("disables the form and shows progress while signing in", async () => {
    let resolveFetch: ((response: Response) => void) | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const busyButton = await screen.findByRole("button", {
      name: "Signing in…",
    });
    expect(busyButton).toBeDisabled();
    expect(screen.getByLabelText("Email")).toBeDisabled();
    expect(screen.getByLabelText("Password")).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Show password" }),
    ).toBeDisabled();

    await act(async () => {
      resolveFetch?.(jsonResponse({ user: USER }));
    });

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("shows a single non-specific error for wrong credentials", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ code: "INVALID_CREDENTIALS" }, 401),
      ),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Email or password is incorrect.");
    expect(alert).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("shows a toast on 429 and re-enables the button after Retry-After", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ code: "RATE_LIMITED" }, 429, { "Retry-After": "1" }),
      ),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(
        "Too many requests. Please wait a moment and try again.",
      );
    });

    const button = screen.getByRole("button", { name: "Sign in" });
    expect(button).toBeDisabled();

    await waitFor(
      () => {
        expect(button).toBeEnabled();
      },
      { timeout: 2_000 },
    );
  });

  it("shows a connection error when the network request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<SignInForm />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByText(
        "We could not reach SyncSpace. Check your connection and try again.",
      ),
    ).toBeVisible();
  });
});

describe("SlowRequestNotice", () => {
  it("appears only after a slow request delay", () => {
    vi.useFakeTimers();
    renderWithQueryClient(<SlowRequestNotice />);

    expect(
      screen.queryByText(
        "Waking up the server. This can take up to a minute.",
      ),
    ).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4_000);
    });

    expect(
      screen.getByText("Waking up the server. This can take up to a minute."),
    ).toBeVisible();
  });

  it("clears the timer when unmounted", () => {
    vi.useFakeTimers();
    const { unmount } = renderWithQueryClient(<SlowRequestNotice />);

    unmount();
    act(() => {
      vi.advanceTimersByTime(4_000);
    });

    expect(vi.getTimerCount()).toBe(0);
  });
});
