import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithQueryClient } from "@/test/render";
import { SignOutButton } from "./sign-out-button";

const mocks = vi.hoisted(() => ({
  toastError: vi.fn(),
  broadcastSignedOut: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { error: mocks.toastError },
}));

vi.mock("@/features/auth/auth-channel", () => ({
  broadcastSignedOut: mocks.broadcastSignedOut,
  subscribeToSignedOut: () => () => undefined,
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

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("SignOutButton", () => {
  it("signs out, clears cached data and notifies other tabs", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ success: true }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    const { queryClient } = renderWithQueryClient(<SignOutButton />);
    queryClient.setQueryData(["auth", "session"], USER);
    queryClient.setQueryData(["documents"], [{ id: "doc-1" }]);

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(queryClient.getQueryData(["auth", "session"])).toBeNull();
    });
    expect(queryClient.getQueryData(["documents"])).toBeUndefined();
    expect(mocks.broadcastSignedOut).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/sign-out",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("disables the button and shows progress while signing out", async () => {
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
    renderWithQueryClient(<SignOutButton />);

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    const busyButton = await screen.findByRole("button", {
      name: "Signing out…",
    });
    expect(busyButton).toBeDisabled();

    await act(async () => {
      resolveFetch?.(jsonResponse({ success: true }));
    });
  });

  it("keeps the session and shows a toast when sign-out fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const user = userEvent.setup();
    const { queryClient } = renderWithQueryClient(<SignOutButton />);
    queryClient.setQueryData(["auth", "session"], USER);

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(
        "We couldn't sign you out. Check your connection and try again.",
      );
    });
    expect(queryClient.getQueryData(["auth", "session"])).toEqual(USER);
    expect(screen.getByRole("button", { name: "Sign out" })).toBeEnabled();
  });
});
