import { z } from 'zod';

/**
 * Error body produced by AllExceptionsFilter for every failed request.
 * `code` is present when the exception carries a machine-readable error code
 * such as EMAIL_TAKEN.
 */
export const errorResponseSchema = z.object({
  code: z
    .string()
    .optional()
    .describe('Machine-readable error code, for example EMAIL_TAKEN.'),
  statusCode: z.number().int().min(100).max(599).describe('HTTP status code.'),
  message: z
    .union([z.string(), z.array(z.string())])
    .describe('Human-readable error message.'),
  requestId: z
    .string()
    .describe('Correlation id, also returned in the x-request-id header.'),
  path: z.string().describe('Request path.'),
  timestamp: z.iso.datetime().describe('Time the response was generated.'),
});
