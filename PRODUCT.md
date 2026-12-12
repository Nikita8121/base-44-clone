# Product

<!-- Always loaded into Claude's context via CLAUDE.md. Keep it short: one line per item. -->

## Goal

A Base44-like platform for "vibe-coded" apps: a user describes an app in plain language, AI generates it, the user sees a live preview, refines it by chatting, and publishes it.

## Features

### Done

- Template groundwork: users CRUD, file uploads to S3 (presigned URLs), health check

### Now

- (nothing yet)

### Ideas

- (add ideas here as they come up)

## Decisions

- 2026-11-21 — Stack: NestJS + Prisma/Postgres + S3 (MinIO locally) · React + Vite · Zod contracts shared via `packages/contracts`
- 2026-11-28 — Backend: simple CQRS modules (controllers/models/repositories/commands/queries); repositories are private to their module
- 2026-11-28 — Frontend: Feature-Sliced Design
- 2026-11-28 — Transactions: not designed yet; brainstorm when a feature first needs one
- 2026-12-12 — Layout: deployable apps in `apps/` (backend, web), shared libs in `packages/`

## Open questions

- What does a generated app include: frontend only, or its own DB/auth/backend too?
- Where and how do generated apps run (sandbox for preview, hosting for published apps)?
- Which AI model(s) generate the code, and how is generation iterated (full regenerate vs. diffs)?
