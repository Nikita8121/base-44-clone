# Product

<!-- Always loaded into Claude's context via CLAUDE.md. Keep it short: one line per item. -->

## Goal

A Base44-like platform for "vibe-coded" apps: a user describes an app in plain language, AI generates it, the user sees a live preview, refines it by chatting, and publishes it.

## Features

### Done

- Template groundwork: users CRUD, file uploads to S3 (presigned URLs), health check

### Now

- Auth: sign-up (full name, email, password) / sign-in by email, 30-day JWT in an httpOnly cookie. Backend done, frontend next
- Workspaces: each user gets one at sign-up (as ADMIN); roles ADMIN / MEMBER; no rename yet

### Ideas

- Purge job for soft-deleted files (remove their S3 objects after a retention period)
- (add ideas here as they come up)

## Decisions

- 2026-11-21 — Stack: NestJS + Prisma/Postgres + S3 (MinIO locally) · React + Vite · Zod contracts shared via `packages/contracts`
- 2026-11-28 — Backend: simple CQRS modules (controllers/models/repositories/commands/queries); repositories are private to their module
- 2026-11-28 — Frontend: Feature-Sliced Design
- 2026-12-19 — Frontend stack: TanStack Router (code-based routes), Tailwind v4 + Headless UI (all components in `shared/ui`), React Hook Form + contract Zod schemas; Apple-like visual style
- 2026-12-12 — Transactions: `@nestjs-cls/transactional` — `@Transactional()` on a handler; repositories use `PrismaTx`
- 2026-12-12 — Auth: email + password (scrypt), stateless JWT (30 days) in httpOnly `access_token` cookie; every route needs auth unless `@Public()`
- 2026-12-12 — Workspaces: sign-up creates "<Full name>'s workspace" with the user as ADMIN; workspace names can't be changed for now
- 2026-12-12 — Soft delete everywhere: every model has `deletedAt`; a Prisma extension turns `delete` into setting it and hides deleted rows
- 2026-12-19 — Backend entities: `entities/` (IX interface + XEntity class with business logic, `fromModel`/`toModel`) replace `models/`; repositories take/return entities
- 2026-12-19 — IDs: UUID v7 (`uuid` package), native Postgres `uuid` columns
- 2026-12-12 — Layout: deployable apps in `apps/` (backend, web), shared libs in `packages/`

## Open questions

- What does a generated app include: frontend only, or its own DB/auth/backend too?
- Where and how do generated apps run (sandbox for preview, hosting for published apps)?
- Which AI model(s) generate the code, and how is generation iterated (full regenerate vs. diffs)?
