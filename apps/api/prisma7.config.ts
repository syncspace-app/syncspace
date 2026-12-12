import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Prisma 7 no longer loads env files automatically. Local values live in the
// repo-root .env.local (written by `neon env pull`), with .env as a fallback.
const here = dirname(fileURLToPath(import.meta.url));
config({
  path: [resolve(here, '../../.env.local'), resolve(here, '../../.env')],
});

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Migrations must use the direct (unpooled) connection; the app uses the
    // pooled DATABASE_URL through the driver adapter at runtime.
    url: process.env['DATABASE_URL_UNPOOLED'],
  },
});
