# App template

pnpm + Turborepo monorepo: **NestJS** (Prisma, Postgres, S3) · **React** (Vite, TanStack Query) · shared **Zod API contracts**.

```
backend/              NestJS API
  src/infra/          shared infrastructure: config, prisma, storage (S3)
  src/common/         Nest helpers: @Contract/@Input, exception filter
  src/modules/        app features: users, files, health
  prisma/             schema + migrations
web/                  Vite + React + TanStack Query
packages/contracts/   Zod schemas + route contracts shared by backend and web
packages/tsconfig/    shared tsconfig presets
docker-compose.yml    Postgres 17 + MinIO (S3) for local development
```

## Getting started

Requires Node ≥ 24, Docker, and pnpm 12 (`npm i -g pnpm@12`, or `corepack enable` on Node versions that ship corepack).

```bash
pnpm install
cp .env.example backend/.env           # then: echo "VITE_API_URL=http://localhost:3000" > web/.env
pnpm db:up                             # postgres :5432, minio :9000 (S3) / :9001 (console, minioadmin/minioadmin)
pnpm db:migrate                        # apply Prisma migrations
pnpm dev                               # API http://localhost:3000 · web http://localhost:5173
```

| Script                                | What it does                                    |
| ------------------------------------- | ----------------------------------------------- |
| `pnpm dev` / `pnpm dev:debug`         | all apps in watch mode (debug: inspector :9229) |
| `pnpm build` / `typecheck` / `lint`   | run across the workspace via turbo              |
| `pnpm format`                         | prettier                                        |
| `pnpm db:up` / `db:down` / `db:reset` | start / stop / wipe local infra                 |
| `pnpm db:migrate` / `db:studio`       | `prisma migrate dev` / Prisma Studio            |

A husky pre-commit hook runs ESLint + Prettier on staged files (lint-staged).

## API contracts

A route is declared once in `packages/contracts`:

```ts
export const usersContract = defineContract({
  getById: defineRoute({
    method: 'GET',
    path: '/users/:id',
    params: IdParamsSchema,
    response: UserSchema,
  }),
});
```

**Backend:** `@Contract(route)` registers the method and path. `@Input()` validates `params`/`query`/`body`, returning 400 with Zod issues on failure. The global interceptor parses the return value with `route.response`, so responses always match the contract and DB-only fields are stripped.

```ts
@Controller()
export class UsersController {
  @Contract(c.getById)
  getById(
    @Input() { params }: RouteInput<typeof c.getById>,
  ): Promise<RouteOutput<typeof c.getById>> {
    return this.users.getById(params.id);
  }
}
```

**Web:** `call(route, input)` is a fully typed fetch. It validates the response, so dates come back as `Date`.

```ts
const user = await call(contract.users.getById, { params: { id } });
```

Errors always have the shape `ApiError { statusCode, message, details? }`.

### Adding an endpoint

1. Add a route to a contract in `packages/contracts/src/*.ts` (register new domains in `index.ts`).
2. Implement it in a controller under `backend/src/modules/<feature>/` with `@Contract` + `@Input`.
3. Call it from `web/src/api/<feature>.ts` with `call(...)`, wrapped in a TanStack Query hook.

## Files / uploads

The bytes go straight from the browser to S3 and never pass through the API:

1. `POST /files` creates a `PENDING` row and returns a presigned PUT URL.
2. The browser `PUT`s the file to that URL.
3. `POST /files/:id/complete` checks that the object exists in S3 and marks the row `UPLOADED`.

`infra/storage` is a plain S3 wrapper. `modules/files` owns the DB records and the upload rules. TODO: a scheduled cleanup of stale `PENDING` uploads.

## Debugging (VS Code / Cursor)

Launch configurations in `.vscode/launch.json`:

- **Full stack**: contracts watch, backend in debug mode, and Chrome on the web app.
- **Backend: Launch**: runs `nest start --debug --watch` and attaches automatically.
- **Backend: Attach (9229)**: attach to an already running `pnpm dev:debug`. It re-attaches after watch restarts.
- **Web: Chrome**: starts Vite and opens Chrome with source maps.

## Notes

- Nest 12 is ESM-only, so the whole repo is ESM. Write imports **without** `.js` extensions: SWC adds them at build time (`resolveFully` in `.swcrc`), and `tsc` is used only for type checking (`moduleResolution: bundler`).
- `@app/contracts` points `types` at its `src/`, so type changes show up in other packages without a rebuild. SWC compiles `dist/` for the backend's runtime.
- Prisma 7 uses `prisma.config.ts` and the `@prisma/adapter-pg` driver adapter. The client is generated into `backend/src/infra/prisma/generated` (gitignored; `turbo` runs `db:generate` before build/dev). Import `PrismaService`, model types and enums from `infra/prisma`; ESLint blocks direct imports of `generated/`.
- MinIO no longer publishes images to Docker Hub, so compose uses `cgr.dev/chainguard/minio`.
