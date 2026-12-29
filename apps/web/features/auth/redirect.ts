const DEFAULT_REDIRECT = "/dashboard";
const PLACEHOLDER_ORIGIN = "http://syncspace.local";

/**
 * Accepts only same-origin relative paths so a crafted `?redirect=` value
 * cannot send a signed-in user to another site.
 */
export function safeRedirect(
  target: string | null | undefined,
  fallback = DEFAULT_REDIRECT,
): string {
  if (typeof target !== "string") {
    return fallback;
  }

  const trimmed = target.trim();

  if (
    trimmed === "" ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback;
  }

  try {
    const url = new URL(trimmed, PLACEHOLDER_ORIGIN);

    if (url.origin !== PLACEHOLDER_ORIGIN) {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
