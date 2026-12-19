# CLAUDE.md

@PRODUCT.md

**Keep `PRODUCT.md` current:** when we decide, start or finish something about the product, update it in the same change (Features, Decisions or Open questions). Use one short line per item and keep the file small. If a request conflicts with a recorded decision, or touches an open question, ask before going ahead.

## Codebase

pnpm + Turborepo monorepo: NestJS 12 API (CQRS, Prisma 7, Postgres, S3/MinIO) · React 19 (Vite, TanStack Query + Router, Tailwind + Headless UI, React Hook Form, FSD) · shared Zod API contracts. Everything is ESM.

## Layout

```
apps/backend/src/
  infra/        config, cqrs, prisma, transactions, crypto, storage — technical services, no business logic
  common/       @Contract/@Input, @Public/@CurrentUser decorators, exception filter
  modules/<x>/  features: controllers/ entities/ repositories/ commands/ queries/ + index.ts
packages/contracts/   Zod schemas + route contracts shared by backend and web
apps/web/src/         FSD: app/ → pages/ → (features/ → entities/) → shared/
```

## Commands

```bash
pnpm db:up              # Postgres + MinIO in Docker
pnpm dev                # all apps (API :3000, web :5173)
pnpm db:migrate         # after editing apps/backend/prisma/schema.prisma
pnpm typecheck && pnpm lint && pnpm build   # run before saying work is done
```

## Rules that always apply

1. Every HTTP route is defined in `packages/contracts` first; backend and web consume it. Never hand-write paths, DTO classes or fetch calls.
2. Backend controllers only dispatch to `CommandBus` / `QueryBus`. Business logic lives in command/query handlers.
3. Only repositories touch the database (`PrismaTx`). A repository is private to its module.
4. Other modules / FSD slices are imported only through their `index.ts`.
5. Write imports without `.js` extensions (SWC adds them at build time). Leave your module or slice through the `@/` alias (`@/infra/prisma`), never `../../../`.
6. Keep it simple: no extra layers (domain/application/…), wrappers or abstractions beyond what is described in the rules. Business logic lives in handlers and in the module's entity classes.
7. **Transactions:** mark the command handler `@Transactional()` (from `infra/prisma`); every repository call inside it, across modules and through the bus, joins the transaction.
8. **Soft delete only.** Every model has `deletedAt DateTime?`. A Prisma extension turns `delete` into setting `deletedAt` and hides deleted rows from reads, so repositories write plain Prisma.
9. **Auth:** every route requires a signed-in user unless marked `@Public()`; get the user with `@CurrentUser()` (`common/auth`).

Rules 2–4 are enforced by ESLint (`eslint.config.js`); fix the code, never disable the rule.

## Where details live

- `.claude/rules/backend.md` — module shape, CQRS, repositories (loads for `apps/backend/**`)
- `.claude/rules/contracts.md` — contract conventions (loads for contracts, controllers, web api)
- `.claude/rules/frontend.md` — FSD essentials (loads for `apps/web/**`)
- Skill `backend-feature` — step-by-step: add an endpoint or a module, end to end
- Skill `feature-sliced-design` — where frontend code belongs (installed via `skills` CLI in `.agents/`, symlinked)
