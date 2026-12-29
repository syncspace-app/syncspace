import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authKeys } from "@/features/auth/auth-keys";
import { WorkspaceGuard } from "./workspace-guard";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
  listener: undefined as (() => void) | undefined,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace, refresh: mocks.refresh }),
}));

vi.mock("@/features/auth/auth-channel", () => ({
  subscribeToSignedOut: (listener: () => void) => {
    mocks.listener = listener;
    return () => {
      mocks.listener = undefined;
    };
  },
}));

const USER = {
  id: "0b6f8a5e-4c1d-4f0a-9d0e-4b3a2c1d5e6f",
  name: "Ada Lovelace",
  email: "ada@example.com",
};

function renderGuard(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <WorkspaceGuard>
        <p>Protected content</p>
      </WorkspaceGuard>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  window.history.replaceState({}, "", "/documents/1?tab=comments");
});

describe("WorkspaceGuard", () => {
  it("renders children while a session exists", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(authKeys.session, USER);

    renderGuard(queryClient);

    expect(screen.getByText("Protected content")).toBeVisible();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("redirects to login with the current path when the session becomes null", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(authKeys.session, USER);
    renderGuard(queryClient);

    act(() => {
      queryClient.setQueryData(authKeys.session, null);
    });

    await waitFor(() => {
      expect(mocks.replace).toHaveBeenCalledWith(
        `/login?redirect=${encodeURIComponent("/documents/1?tab=comments")}`,
      );
    });
    expect(mocks.refresh).toHaveBeenCalled();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });

  it("clears the session and user-scoped data when another tab signs out", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(authKeys.session, USER);
    queryClient.setQueryData(["documents"], [{ id: "doc-1" }]);
    renderGuard(queryClient);

    act(() => {
      mocks.listener?.();
    });

    await waitFor(() => {
      expect(queryClient.getQueryData(authKeys.session)).toBeNull();
    });
    expect(queryClient.getQueryData(["documents"])).toBeUndefined();
    expect(mocks.replace).toHaveBeenCalledWith(
      `/login?redirect=${encodeURIComponent("/documents/1?tab=comments")}`,
    );
  });
});
