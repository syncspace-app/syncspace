import { z } from "zod";

type ApiErrorKind = "http" | "network" | "invalid-response";

type ApiErrorInput = {
  kind: ApiErrorKind;
  status: number | null;
  message: string;
  code?: string;
  retryAfterSeconds?: number;
};

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly code: string | undefined;
  readonly retryAfterSeconds: number | undefined;

  constructor(input: ApiErrorInput) {
    super(input.message);
    this.name = "ApiError";
    this.kind = input.kind;
    this.status = input.status;
    this.code = input.code;
    this.retryAfterSeconds = input.retryAfterSeconds;
  }
}

const errorEnvelopeSchema = z.object({
  code: z.string().optional(),
  message: z.union([z.string(), z.array(z.string())]).optional(),
});

const SESSION_ERROR_CODES = new Set(["UNAUTHENTICATED", "SESSION_EXPIRED"]);

export function isSessionError(error: unknown): error is ApiError {
  return (
    error instanceof ApiError &&
    error.status === 401 &&
    error.code !== undefined &&
    SESSION_ERROR_CODES.has(error.code)
  );
}

type ApiFetchOptions<T> = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
};

export async function apiFetch<T>(
  path: `/api/${string}`,
  options: ApiFetchOptions<T>,
): Promise<T> {
  const { method = "GET", body, schema, signal } = options;

  let response: Response;

  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }

    throw new ApiError({
      kind: "network",
      status: null,
      message: "Could not reach the server.",
    });
  }

  const payload = await readJson(response);

  if (!response.ok) {
    const envelope = errorEnvelopeSchema.safeParse(payload);
    const message = envelope.success
      ? formatEnvelopeMessage(envelope.data.message)
      : undefined;

    throw new ApiError({
      kind: "http",
      status: response.status,
      code: envelope.success ? envelope.data.code : undefined,
      message: message ?? `Request failed with status ${response.status}.`,
      retryAfterSeconds: parseRetryAfter(
        response.headers.get("Retry-After"),
      ),
    });
  }

  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    throw new ApiError({
      kind: "invalid-response",
      status: response.status,
      message: "The server returned an unexpected response.",
    });
  }

  return parsed.data;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();

  if (text === "") {
    return undefined;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

function formatEnvelopeMessage(
  message: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(message)) {
    return message.join(" ");
  }

  return message;
}

export function parseRetryAfter(header: string | null): number | undefined {
  if (header === null) {
    return undefined;
  }

  const trimmed = header.trim();

  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }

  const date = Date.parse(trimmed);

  if (Number.isNaN(date)) {
    return undefined;
  }

  return Math.max(0, Math.ceil((date - Date.now()) / 1000));
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
