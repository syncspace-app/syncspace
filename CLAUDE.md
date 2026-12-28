# CLAUDE.md

## Project

SyncSpace is an offline-first, real-time collaborative document workspace (portfolio-grade MVP, ~14 days, 2 devs). Users edit rich-text documents together live and keep working offline; the UI must always report whether work is saved locally, syncing, or durably persisted on the server. Read [docs/project-brief.md](docs/project-brief.md) fully before implementing anything.

## Monorepo layout

Yarn workspaces + Turborepo; one modular monolith (no microservices).

- `apps/web` — Next.js App Router, React, Tailwind, shadcn/ui, Tiptap, Yjs, y-indexeddb, Zustand, TanStack Query.
- `apps/api` — NestJS 12 (ESM-only; `module` and `moduleResolution` are `nodenext`; relative imports need `.js` extensions), Prisma, Better Auth, Hocuspocus (shares the HTTP server on `/collaboration`), Swagger.
- Package scope: `@syncspace/*` — `@syncspace/web`, `@syncspace/api`. Set on Day 1; do not rename.

Planned: `packages/contracts` (`@syncspace/contracts`) — added when the first shared schema is needed; built with tsup, consumable by the ESM web and api apps.

Target structure lives in brief §8. Folders are created only once a file needs a home.

## Rules

- If CLAUDE.md conflicts with an AGENTS.md, CLAUDE.md wins.
- Strict TypeScript everywhere. No untyped escape hatches without justification.
- Create a folder only when a file needs one. No empty abstractions or speculative services/packages.
- Never invent package APIs. Check current official docs or `--help` when unsure; verify Better Auth + NestJS and Hocuspocus persistence APIs before building on them.
- No secrets in code. `.env` files are never committed; `.env.example` holds placeholders and is committed. Never put DB URLs, auth secrets or private credentials in `NEXT_PUBLIC_*`.
- Database is Neon only (no Docker, no local Postgres). Each developer uses their own Neon dev branch via a local `.env`. Never point local work at the production branch. Prisma migrations use `DIRECT_URL`; check current Prisma + Neon docs before configuring.
- The backend enforces authorization; hiding UI controls is not authorization. Never trust client-supplied user IDs or roles.
- Avoid unnecessary dependencies. Use shared contracts only where they provide real value.
- Tooling: `apps/api` uses Vitest (unit + e2e via supertest) and oxlint; `apps/web` uses ESLint. Vitest does not emit decorator metadata — add SWC decorator-metadata config once API services use constructor injection.
- Do not treat a WebSocket connection as proof of durable persistence (brief §6.4).

## Backend API documentation

- Swagger/OpenAPI docs are part of every backend change, not an afterthought. When a change adds, changes or removes a REST route, status code, body, query/path parameter, auth requirement or error code, update the `@nestjs/swagger` decorators and zod schemas in the same change, and update `apps/api/test/openapi.e2e-spec.ts` when the documented surface changes.
- Setup lives in `apps/api/src/swagger.ts`; Swagger UI is served at `/docs`, the OpenAPI JSON at `/docs-json` and YAML at `/docs-yaml` (from dev, `http://localhost:4000/docs`).
- Document every controller with `@ApiTags` and every handler with `@ApiOperation` and its success response decorator. Document each error status and response header the endpoint can return (for example `Retry-After` on 429 and `Set-Cookie` on sign-in/out). Authenticated endpoints use `@ApiCookieAuth('session')`.
- Do not hand-write a second OpenAPI schema. Reuse the endpoint's zod schemas through Standard Schema: `@Body({ schema })` (validated by the global `StandardSchemaValidationPipe`) for request bodies, and `standardSchema` in response decorator options for response bodies. Define response schemas next to the module (for example `modules/auth/auth.responses.ts`), infer the handler return types from them, and reuse `errorResponseSchema` from `common/filters/error-response.schema.ts` for error responses.
- Exclude an endpoint only with `@ApiExcludeEndpoint` plus a comment explaining why.

## Frontend (apps/web)

### Design source of truth

- Before any UI work, read `docs/design-system.md` and the matching row in `docs/design/README.md`, then open the listed images in `docs/design/screens/`. Do not build parts marked outdated. If a picture and the spec disagree, stop and ask.

### shadcn first

- Use shadcn/ui components for every standard UI element (button, input, select, dialog, drawer, dropdown, tabs, tooltip, toast, skeleton, avatar, badge, and so on). Do not hand-build an equivalent, and do not add another component library.
- If a needed component is not installed, add it with the shadcn CLI from `apps/web` (`yarn dlx shadcn@latest add <name>`; check `--help` and the current docs first). Review the generated file before using it.
- shadcn here runs on Base UI (see `components.json`). Use the `render` prop, not Radix `asChild`. Read the installed file in `components/ui/` before using a component, and never copy Radix examples from memory.
- `components/ui/` files are ours to edit, deliberately and in small diffs, to match the design (for example button heights and variants). Feature components go in `components/<area>/` and compose the shadcn ones.

### Styling

- Tailwind utilities with the semantic tokens from `app/globals.css` (`bg-card`, `text-muted-foreground`, `border-border`, `text-primary`). No raw hex, no `bg-white`, no arbitrary values unless the design needs one, and say why.
- Mobile first: base styles for 320 px, then `sm:`, `md:`, `lg:`. No horizontal page scroll. Use `min-h-dvh`, 44 px touch targets on mobile, and logical classes (`ms-`, `me-`, `ps-`, `pe-`, `text-start`).
- No `dark:` color variants; tokens cover both themes. Check every screen in light and dark.
- Combine classes with `cn` from `@/lib/utils`. Variants use `cva`, as in `components/ui/button.tsx`.

### Components and structure

- Server components by default. Add `"use client"` only for interaction, browser APIs or hooks, and keep client components small and near the leaves.
- Function components with typed props. No `any`, no `React.FC`. Named exports; default exports only where Next requires them (page, layout, loading, error, not-found).
- Files are kebab-case, components PascalCase, hooks `useX`. Import with `@/`. Tests sit beside the code as `*.test.ts(x)`.
- Derive values during render. Use `useEffect` only to sync with something outside React, and always clean up. No `useMemo` or `useCallback` without a measured need.
- Yjs, IndexedDB and sync logic live in `features/document-sync/` as plain TypeScript with no React imports. No business logic and no Next.js API routes in the web app; the backend owns it.

### Data, state and text

- Server data: TanStack Query with stable keys and one function per endpoint in `lib/api`. Never fetch inside `useEffect`. UI-only state starts local; use Zustand only when distant components share it.
- Document content lives only in Yjs. Never copy it into React state or Zustand. Sync status comes from `deriveStatus` in `features/document-sync`; components display it and never compute it.
- Validate untrusted input with zod at the boundary.
- Keep user-visible text as whole-sentence JSX literals (no sentence concatenation) so it can be moved into messages later.

### Accessibility and states

- Baseline is **WCAG 2.0 Level A**. Keep text contrast at the design system's AA target: 4.5:1 for body text, 3:1 for large text and UI graphics, in both themes.
- Semantic landmarks and heading order: one `h1`, `header`/`nav`/`main`/`footer`, labeled navigation. Every page starts with a skip link to a focusable `<main id="main-content">`.
- Every interactive control is keyboard-reachable with a visible focus ring. Icon-only buttons need an accessible name; use `aria-pressed`, `aria-expanded` and `aria-controls` for stateful controls.
- Modal and flyout layers trap focus with `react-focus-lock` (`FocusLock`), close on Escape and outside click, lock background scroll, and return focus to the trigger. Do not hand-roll a focus trap.
- Same-page anchor links target a `tabIndex={-1}` section so focus follows the scroll.
- Touch targets are at least 44 × 44 px below `lg`. Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Status is icon plus text, announced with `aria-live`, never color alone.
- Before closing a UI task, run a keyboard pass and an automated WCAG A/AA audit (axe or Lighthouse) and fix violations. Every data view has loading (skeleton), empty and error states from the design.

### Next.js and checks

- Use `next/font`, `next/image` and the metadata API. Add `loading.tsx`, `error.tsx` and `not-found.tsx` where a route needs them. The editor loads client-only through a dynamic import; check the current Next docs for the rule.
- Test components that have behavior with Vitest and React Testing Library (behavior, not snapshots). Pure functions such as `deriveStatus` get table-driven tests.
- Before finishing a UI task, run `yarn typecheck`, `yarn lint` and `yarn build`, then check 320, 768 and 1280 px in both themes against the pictures, and list any differences.

## Workflow

- Work in small, verifiable steps. Inspect the repo before assuming; agree on contracts before building both sides of a boundary.
- After meaningful changes run, in order: `yarn typecheck`, `yarn lint`, `yarn build`.
- Never claim something works without running it. If it was not run, say so plainly.
- If Playwright or any browser tooling is used to verify UI, delete every artifact it generated (screenshots, traces, videos, `.playwright-mcp/`, etc.) before finishing. These files are never committed.
- Never commit or push unless explicitly asked. Use Yarn only (never npm or pnpm); Node 20+.
- End each task by listing the exact files changed and any known issues, limitations or unresolved questions.

## Commands

Run from the repo root; each maps to a turbo task.

| Command          | Purpose                         |
| ---------------- | ------------------------------- |
| `yarn dev`       | Start `web` + `api` in dev mode |
| `yarn build`     | Build all packages and apps     |
| `yarn lint`      | Lint                            |
| `yarn typecheck` | TypeScript check                |
| `yarn test`      | Run tests                       |

## Out of scope for now

Deployment, AI features, Redis, microservices, Docker, local database containers. Do not scaffold or add infrastructure for these unless explicitly asked.
