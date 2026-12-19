---
paths:
  - 'packages/contracts/**'
  - 'apps/backend/src/modules/*/controllers/**'
  - 'apps/web/src/**/api/**'
---

# API contracts

`packages/contracts` is the single source of truth for the HTTP API. Every route is defined there first.

## Defining routes

- One file per domain: `src/<domain>.ts`, which exports its schemas, their inferred types and a `<domain>Contract`:

  ```ts
  export const UserSchema = z.object({ id: z.uuid(), email: z.email(), createdAt: DateSchema });
  export type User = z.infer<typeof UserSchema>;

  /** Every route of this contract starts with this path. */
  const BASE_PATH = '/users';

  export const usersContract = defineContract({
    getById: defineRoute({
      method: 'GET',
      path: `${BASE_PATH}/:id`,
      params: IdParamsSchema,
      response: UserSchema,
    }),
  });
  ```

- Each file has a private `BASE_PATH` constant; every `path` is `BASE_PATH` or starts with `` `${BASE_PATH}/…` ``.
- IDs are UUIDs: `z.uuid()` (`IdParamsSchema` for `:id`).
- Register the domain in `src/index.ts` (`export * from './<domain>'` and add it to `contract`).
- Naming: schemas `XSchema`, types `X`, request bodies `CreateXSchema` / `UpdateXSchema`, contract keys are verbs (`list`, `getById`, `create`, `update`, `remove`).
- `params`, `query` and `body` are Zod schemas. Query values arrive as strings, so use `z.coerce` for numbers and booleans.
- Dates use `DateSchema` (coerced), so the server returns `Date` and the client gets `Date` back.
- `response` describes the success body only. Errors always use `ApiErrorSchema`.
- `status` is optional (POST defaults to 201, everything else to 200).
- The package depends only on `zod`. No Nest, React or Prisma.

## Using routes

- Backend: `@Contract(contract.x.y)` + `@Input()` in a controller (see `.claude/rules/backend.md`). The response is parsed with `route.response`, which strips fields not in the schema.
- Web: `call(contract.x.y, { params, query, body })` from `@/shared/api`, wrapped in a TanStack Query hook. Never call `fetch` for the API directly.

## Changing a contract

- A contract change is an API change. Update the backend handler and the web callers in the same change.
- Run `pnpm typecheck`: both sides fail to compile if they drift.
