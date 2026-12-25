const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/i;

/**
 * Returns a safe href for the link editor, or null when the input is empty,
 * unparseable or uses a scheme outside http, https and mailto.
 */
export function normalizeLinkHref(raw: string): string | null {
  const trimmed = raw.trim();

  if (!trimmed) {
    return null;
  }

  const candidate = HAS_SCHEME.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/\//, "")}`;

  let url: URL;

  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  return ALLOWED_PROTOCOLS.has(url.protocol.toLowerCase()) ? candidate : null;
}

export function isAllowedLinkHref(href: string | null | undefined): boolean {
  if (!href) {
    return false;
  }

  try {
    return ALLOWED_PROTOCOLS.has(new URL(href).protocol.toLowerCase());
  } catch {
    return false;
  }
}
