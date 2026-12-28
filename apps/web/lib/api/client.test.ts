import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ApiError, apiFetch, parseRetryAfter } from "./client";

const okSchema = z.object({ ok: z.literal(true) });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiFetch", () => {
  it("sends JSON with same-origin credentials and validates the response", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiFetch("/api/auth/sign-in/email", {
      method: "POST",
      body: { email: "ada@example.com", password: "secret" },
      schema: okSchema,
    });

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/sign-in/email",
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        body: JSON.stringify({
          email: "ada@example.com",
          password: "secret",
        }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      }),
    );
  });

  it("turns an error envelope into an ApiError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(
          JSON.stringify({
            code: "EMAIL_TAKEN",
            statusCode: 422,
            message: "An account with this email already exists.",
            requestId: "req-1",
            path: "/api/auth/sign-up/email",
            timestamp: "2026-12-20T00:00:00.000Z",
          }),
          { status: 422, headers: { "Content-Type": "application/json" } },
        );
      }),
    );

    const error = await apiFetch("/api/auth/sign-up/email", {
      method: "POST",
      body: {},
      schema: okSchema,
    }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      kind: "http",
      status: 422,
      code: "EMAIL_TAKEN",
    });
  });

  it("handles an error response with no code or JSON body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response("Bad gateway", { status: 502 });
      }),
    );

    await expect(
      apiFetch("/api/auth/get-session", { schema: okSchema }),
    ).rejects.toMatchObject({
      kind: "http",
      status: 502,
      code: undefined,
      message: "Request failed with status 502.",
    });
  });

  it("reads Retry-After on a 429 response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(
          JSON.stringify({
            code: "RATE_LIMITED",
            message: "Too many attempts.",
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": "45",
            },
          },
        );
      }),
    );

    await expect(
      apiFetch("/api/auth/sign-in/email", {
        method: "POST",
        body: {},
        schema: okSchema,
      }),
    ).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
      retryAfterSeconds: 45,
    });
  });

  it("reports network failures separately from HTTP errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );

    await expect(
      apiFetch("/api/auth/get-session", { schema: okSchema }),
    ).rejects.toMatchObject({
      kind: "network",
      status: null,
    });
  });

  it("rejects a successful response with an unexpected shape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return new Response(JSON.stringify({ ok: false }), { status: 200 });
      }),
    );

    await expect(
      apiFetch("/api/auth/get-session", { schema: okSchema }),
    ).rejects.toMatchObject({
      kind: "invalid-response",
      status: 200,
    });
  });
});

describe("parseRetryAfter", () => {
  it("parses seconds", () => {
    expect(parseRetryAfter("12")).toBe(12);
  });

  it("parses an HTTP date", () => {
    const future = new Date(Date.now() + 10_000).toUTCString();
    expect(parseRetryAfter(future)).toBeGreaterThan(0);
  });

  it("returns undefined for missing or invalid values", () => {
    expect(parseRetryAfter(null)).toBeUndefined();
    expect(parseRetryAfter("soon")).toBeUndefined();
  });
});
