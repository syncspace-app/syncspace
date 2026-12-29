import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { authKeys } from "@/features/auth/auth-keys";
import { WorkspaceUserFooter } from "./workspace-user-footer";

const USER = {
  id: "0b6f8a5e-4c1d-4f0a-9d0e-4b3a2c1d5e6f",
  name: "Ada Lovelace",
  email: "ada@example.com",
};

describe("WorkspaceUserFooter", () => {
  it("shows the initials avatar and display name from the session", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    queryClient.setQueryData(authKeys.session, USER);

    render(
      <QueryClientProvider client={queryClient}>
        <WorkspaceUserFooter />
      </QueryClientProvider>,
    );

    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
  });
});
