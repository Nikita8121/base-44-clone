# App template

pnpm + Turborepo monorepo: **NestJS** (Prisma, Postgres, S3) · **React** (Vite, TanStack Query) · shared **Zod API contracts**.

```
apps/backend/src/
  infra/          config, cqrs, prisma, storage (technical services)
  common/         @Contract/@Input decorators, exception filter
  modules/<x>/    controllers/ entities/ repositories/ commands/ queries/ + index.ts
apps/backend/prisma/  schema + migrations
apps/web/src/         FSD: app/ (router, layouts) → pages/ → shared/ (api, auth, ui)
packages/contracts/   Zod schemas + route contracts shared by backend and web
packages/tsconfig/    shared tsconfig presets
docker-compose.yml    Postgres 17 + MinIO (S3) for local development
```

## Getting started

Requires Node ≥ 24, Docker, and pnpm 12 (`npm i -g pnpm@12`, or `corepack enable` on Node versions that ship corepack).

```bash
pnpm install
cp .env.example apps/backend/.env           # then: echo "VITE_API_URL=http://localhost:3000" > apps/web/.env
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

## Architecture

The rules live in [`CLAUDE.md`](CLAUDE.md) and [`.claude/rules/`](.claude/rules), and ESLint enforces the important ones.

- **Contracts first:** every route is defined in `packages/contracts`. The backend binds it with `@Contract` + `@Input`, and the web calls it with `call(route)`.
- **Backend modules** use CQRS: controllers only dispatch commands and queries, handlers hold the business logic, and a module-private repository is the only code that touches Prisma. Other modules are imported only through their `index.ts`.
- **Frontend** follows [Feature-Sliced Design](https://fsd.how): imports go down `app → pages → features → entities → shared`, and slices are imported only through their `index.ts`. Routes live in `app/router.tsx` (TanStack Router), UI components in `shared/ui` (Tailwind + Headless UI), and forms use React Hook Form with the contract schemas.
- **Transactions:** `@Transactional()` on a command handler (`@nestjs-cls/transactional`); repositories query through `PrismaTx`.
- **Soft delete only:** every model has `deletedAt`. A Prisma extension turns `delete` into setting it and hides deleted rows from reads.
- **Auth:** a 30-day JWT in an httpOnly `access_token` cookie. Every route requires it unless marked `@Public()`.

Claude Code skills: `backend-feature` (add an endpoint or module end to end) and `feature-sliced-design`, which was installed with the `skills` CLI into `.agents/` and is symlinked into `.claude/skills/`.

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
  constructor(private readonly queryBus: QueryBus) {}

  @Contract(c.getById)
  getById(
    @Input() { params }: RouteInput<typeof c.getById>,
  ): Promise<RouteOutput<typeof c.getById>> {
    return this.queryBus.execute(new GetUserByIdQuery(params.id));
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
2. Add a command or query + handler, the repository methods, and a controller method (`@Contract` + `@Input` → `bus.execute`) in `apps/backend/src/modules/<feature>/`. The `backend-feature` skill walks through it.
3. Call it from the page's `api/` segment (`apps/web/src/pages/<page>/api/`) with `call(...)`, wrapped in a TanStack Query hook.

## Files / uploads

The bytes go straight from the browser to S3 and never pass through the API:

1. `POST /files` creates a `PENDING` row and returns a presigned PUT URL.
2. The browser `PUT`s the file to that URL.
3. `POST /files/:id/complete` checks that the object exists in S3 and marks the row `UPLOADED`.

`infra/storage` is a plain S3 wrapper. `modules/files` owns the DB records and the upload rules (commands `CreateFileUpload`, `CompleteFileUpload`, `DeleteFile`). TODO: a scheduled cleanup of stale `PENDING` uploads.

## Debugging (VS Code / Cursor)

Launch configurations in `.vscode/launch.json`:

- **Full stack**: contracts watch, backend in debug mode, and Chrome on the web app.
- **Backend: Launch**: runs `nest start --debug --watch` and attaches automatically.
- **Backend: Attach (9229)**: attach to an already running `pnpm dev:debug`. It re-attaches after watch restarts.
- **Web: Chrome**: starts Vite and opens Chrome with source maps.

## Notes

- Nest 12 is ESM-only, so the whole repo is ESM. Write imports **without** `.js` extensions: SWC adds them at build time (`resolveFully` in `.swcrc`), and `tsc` is used only for type checking (`moduleResolution: bundler`).
- `@app/contracts` points `types` at its `src/`, so type changes show up in other packages without a rebuild. SWC compiles `dist/` for the backend's runtime.
- Prisma 7 uses `prisma.config.ts` and the `@prisma/adapter-pg` driver adapter. The client is generated into `apps/backend/src/infra/prisma/generated` (gitignored; `turbo` runs `db:generate` before build/dev). Import `PrismaTx`, `Transactional`, model types and enums from `infra/prisma`; ESLint blocks direct imports of `generated/`.
- MinIO no longer publishes images to Docker Hub, so compose uses `cgr.dev/chainguard/minio`.
