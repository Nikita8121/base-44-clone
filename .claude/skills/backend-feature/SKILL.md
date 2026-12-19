---
name: backend-feature
description: >
  Step-by-step guide for adding API functionality to this repo end to end:
  a new endpoint on an existing backend module, or a new NestJS module.
  Covers the Zod contract in packages/contracts, Prisma schema and migration,
  the module's entities, repository, CQRS command/query + handler, contract-driven
  controller, module wiring and public index.ts, the web query hook, and
  verification. Use when the user asks to add/change an endpoint, route, API,
  CRUD, command, query, repository or backend module, or to call a new endpoint
  from the web app.
---

# Add a backend feature (end to end)

Read `.claude/rules/backend.md` and `.claude/rules/contracts.md` first if they are not already loaded. Copy-paste templates are in `references/templates.md`. The live examples to copy from are `apps/backend/src/modules/users` (simple CRUD) and `apps/backend/src/modules/files` (uses an infra service).

## 0. Decide

- **Which module owns it?** It's the module that owns the data being written. A new aggregate or table means a new module.
- **Command or query?** If it changes state, it's a command. If it only reads, it's a query.
- **Does it need atomic writes across several tables or repositories?** Mark the command handler `@Transactional()` (from `infra/prisma`).
- **Is the route open to signed-out users?** Every route needs auth by default. Mark open ones `@Public()`, and use `@CurrentUser()` for the user (`common/auth`).
- **Does it need another module's data?** Use the other module's exported query or command through the bus. If that module doesn't export one yet, add it there and export it from its `index.ts`.

## 1. Contract — `packages/contracts/src/<domain>.ts`

1. Add or extend the Zod schemas (`XSchema`, `CreateXSchema`) and their `type X = z.infer<…>`.
2. Add the route to `<domain>Contract` with `defineRoute({ method, path, params?, query?, body?, response })`. Paths start with the file's `BASE_PATH`.
3. For a new domain, add `export * from './<domain>'` and the contract entry to `src/index.ts`.

## 2. Database (only if the schema changes)

1. Edit `apps/backend/prisma/schema.prisma`. Every model gets `id String @id @default(uuid(7)) @db.Uuid` and `deletedAt DateTime?` (soft delete is automatic, see backend rules). A unique column becomes a partial unique index in the migration SQL.
2. Run `pnpm db:migrate --name <what-changed>`, which also regenerates the client.

## 3. Module files — `apps/backend/src/modules/<module>/`

Follow this order. Each step has a template in `references/templates.md`.

1. **entities/** — `<name>.entity.ts` with the `IX` interface and the `XEntity` class (private constructor(props), `static create()`, business methods, `fromModel` / `toModel`), exported from `entities/index.ts`.
2. **repositories/** — add the methods you need to `<module>.repository.ts`: `create(entity)`, `update(entity)`, `delete(id)` and intent-named reads, mapping with `XEntity.fromModel(row)`. Types only the repository needs go in `<module>.repository.types.ts`. A new repository also goes into `<MODULE>_REPOSITORIES`.
3. **commands/** or **queries/** — create a folder `<verb-noun>/` containing:
   - `<verb-noun>.command.ts`: `class XCommand extends Command<IX>` with readonly constructor params; its input type (`XInput`) lives here too.
   - `<verb-noun>.handler.ts`: `@CommandHandler(XCommand)`. It loads entities through the repository, calls their methods, writes them back, and throws Nest HTTP exceptions.
   - Then export the command class and add the handler to `<MODULE>_COMMAND_HANDLERS` in `commands/index.ts` (queries work the same way).
4. **controllers/** — add a method with `@Contract(contract.<domain>.<route>)` + `@Input()` whose body is a single `bus.execute(new XCommand(...))`.
5. **index.ts** (module root) — export the command/query only if another module needs it, and the `IX` interface (never the entity class or the repository).

For a **new module**, also create `<module>.module.ts` that spreads the four arrays, then add the module to `imports` in `apps/backend/src/app.module.ts` (under `// features`).

## 4. Web

1. Put the hook in the page that uses it: `apps/web/src/pages/<page>/api/<domain>.ts`. Use `useQuery` / `useMutation` around `call(contract.<domain>.<route>, { params, query, body })`.
2. Mutations invalidate the related query keys.
3. If several slices need the hook, move it to `shared/api` (see the `feature-sliced-design` skill).

## 5. Verify

```bash
pnpm typecheck && pnpm lint && pnpm build
pnpm dev   # then exercise the route:
curl -s localhost:3000/<path> | jq
curl -s -XPOST localhost:3000/<path> -H 'content-type: application/json' -d '{…}'   # also send an invalid body → expect 400
```

Lint errors from `boundaries/dependencies` or `no-restricted-imports` mean an architecture rule was broken. Fix the import, don't disable the rule.

## Checklist

- [ ] Route exists in contracts; no hand-written paths or DTO classes
- [ ] Controller method is one `bus.execute(...)`
- [ ] Command/query extends `Command<R>` / `Query<R>`; handler in its own file; both registered via `index.ts` arrays
- [ ] Only the repository touches Prisma; it is not exported from the module
- [ ] Business rules are entity methods; `index.ts` exports `IX`, not the entity class
- [ ] Other modules used only via their `index.ts` + bus
- [ ] Web uses `call(contract…)` in a hook inside the consuming slice
- [ ] typecheck, lint and build pass; endpoint exercised with curl
