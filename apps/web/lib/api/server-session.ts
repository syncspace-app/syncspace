import "server-only";
import { headers } from "next/headers";
import { sessionResponseSchema, type AuthUser } from "@/lib/api/auth";

const DEFAULT_API_URL = "http://localhost:4000";

/**
 * Resolves the signed-in user for server components. A missing or rejected
 * session returns null; an unreachable or broken API throws so callers do not
 * mistake an outage for being signed out.
 */
export async function getServerSession(): Promise<AuthUser | null> {
  const cookieHeader = (await headers()).get("cookie");

  if (!cookieHeader) {
    return null;
  }

  const apiUrl = process.env.API_URL ?? DEFAULT_API_URL;
  const response = await fetch(`${apiUrl}/api/auth/get-session`, {
    headers: {
      Accept: "application/json",
      cookie: cookieHeader,
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Session check failed with status ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const parsed = sessionResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error("Session response did not match the expected shape.");
  }

  return parsed.data.user;
}
