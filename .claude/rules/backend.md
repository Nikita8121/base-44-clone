---
paths:
  - 'apps/backend/**'
---

# Backend architecture

## Module shape

```
modules/users/
├─ users.module.ts        registers USERS_CONTROLLERS, USERS_REPOSITORIES, USERS_COMMAND_HANDLERS, USERS_QUERY_HANDLERS
├─ index.ts               PUBLIC API: UsersModule, public commands/queries, entity interfaces (IUser)
├─ controllers/           index.ts + users.controller.ts
├─ entities/              index.ts + user.entity.ts (IUser + UserEntity class)
├─ repositories/          index.ts + users.repository.ts (+ users.repository.types.ts if it needs types)
├─ commands/              index.ts + create-user/{create-user.command.ts, create-user.handler.ts}
└─ queries/               index.ts + get-user-by-id/{get-user-by-id.query.ts, get-user-by-id.handler.ts}
```

- Every folder exports through its `index.ts`. Inside the module, import across folders via the barrel: `from '../repositories'`, `from '../../entities'`.
- Anything outside the module (`infra/`, `common/`, other modules) is imported with the `@/` alias for `src/`: `from '@/infra/prisma'`, `from '@/modules/users'`. Never climb out with `../../../`.
- The folder `index.ts` of `commands/`, `queries/`, `controllers/`, `repositories/` exports the classes **and** an array (`USERS_COMMAND_HANDLERS`, …) that the module file spreads into `providers` / `controllers`.
- Create only the folders a module needs (e.g. `health` has no repository).

## Controllers

- `@Controller()` with no prefix. Each method: `@Contract(route)` + `@Input()`, typed with `RouteInput<typeof route>` / `Promise<RouteOutput<typeof route>>`.
- The body is a single `this.commandBus.execute(...)` or `this.queryBus.execute(...)`. No services, repositories or logic.
- Never use Nest route/param decorators (`@Get`, `@Body`, …). ESLint blocks them.

## Commands & queries

- A command changes state (it may return the result). A query only reads.
- `class CreateUserCommand extends Command<IUser>` / `class GetUserByIdQuery extends Query<IUser>`. The generic is the result type, so `bus.execute()` is fully typed. Never pass generics to `execute`.
- A command's input type lives in the command file (`export interface CreateUserInput`), next to the class that takes it.
- The handler goes in its own file next to the command: `@CommandHandler(CreateUserCommand) class CreateUserHandler implements ICommandHandler<CreateUserCommand>`.
- Handlers hold the business logic. They may inject their own module's repositories, infra services (`StorageService`, `AppConfig`) and `CommandBus` / `QueryBus`.
- Errors: throw Nest HTTP exceptions (`NotFoundException`, `ConflictException`, `BadRequestException`, …). No result wrappers, and no try/catch just to log and rethrow.

## Repositories

- Repositories are the only classes that touch the database (ESLint enforced). They inject `PrismaTx` from `infra/prisma` (never `generated/`) and query through `this.db.tx.<model>` so they join an active transaction.
- They take and return entities, mapping with `Entity.fromModel(row)` / `entity.toModel()`. `Prisma.*` types never leak out.
- Writes are `create(entity)`, `update(entity)` (writes the entity's current state to its row) and `delete(id)`. Reads are named by intent (`findById`, `findByEmail`, `findUploaded`). Add a method only when something uses it.
- Types only the repository needs (e.g. a read shape like `UserWorkspace`) go in `<name>.repository.types.ts` next to it.
- A repository is listed in the module `providers` and is **never** exported: not in `@Module({ exports })` and not from the module `index.ts`.

## Entities

- `entities/<name>.entity.ts` holds `I<Name>`, the interface other modules see, and `<Name>Entity`, the class with the business logic.
- The constructor is private and takes one props object. Create through `static create(input)`, which generates the id (`uuidv7()` from `uuid`) and defaults, or `static fromModel(row)` when loading. `toModel()` returns the row to write.
- Business rules live here as methods (`file.markUploaded(size)`, `user.verifyPassword(plain)`). Handlers load the entity, call methods, then pass it to the repository.
- Secrets use runtime-private `#fields` (`#passwordHash`), so they never reach JSON, logs or responses.
- Entities import only Prisma _types_ (`UserModel` from `infra/prisma`) and plain helpers (`infra/crypto`); never repositories, services or other modules. Persistence details like `deletedAt` / `updatedAt` stay out of them.
- The module `index.ts` exports only the `I<Name>` interfaces, never the entity class.

## Cross-module

- Import another module only via its `index.ts` (ESLint enforced).
- To read or change another module's data, dispatch the command or query it exports through the bus. Never reach into its repository.
- Export from `index.ts` only what other modules really need.
- `infra/` and `common/` never import from `modules/`.

## Transactions

- Put `@Transactional()` (import from `infra/prisma`) on a command handler's `execute` when it must write atomically. Everything it does through repositories, including other modules' commands dispatched on the bus, runs in one transaction. Example: `auth/commands/sign-up`.
- This works because repositories inject `PrismaTx` and query through `this.db.tx`, which is the active transaction client or the plain client outside one.

## Soft delete

- Every model has `deletedAt DateTime?`. The Prisma soft-delete extension (`infra/prisma/soft-delete.extension.ts`) handles it, so repositories write plain Prisma:
  - `delete` / `deleteMany` set `deletedAt` instead of removing the row (also inside transactions);
  - reads and updates add `deletedAt: null` automatically. Pass an explicit `deletedAt` (e.g. `undefined`) to see deleted rows on purpose.
- The extension filters only the queried model. Relations loaded with `include` and relation filters need an explicit `deletedAt: null` (example: `WorkspacesRepository.findByMember`).
- A unique column on a soft-deletable table becomes a partial unique index (`WHERE "deletedAt" IS NULL`), added as raw SQL in the migration. Example: `User.email`.

## Auth

- A global guard (auth module) requires a valid `access_token` cookie on every route. Mark open routes `@Public()`, and read the user with `@CurrentUser()`. Both come from `common/auth`.

## Database

- After editing `prisma/schema.prisma`, run `pnpm db:migrate` with a descriptive `--name`. Commit the migration and never edit an applied one.
- The generated client lives in `infra/prisma/generated` (gitignored). Model types are re-exported from `infra/prisma` as `UserModel`, `FileModel`, …
- IDs are UUID v7: `id String @id @default(uuid(7)) @db.Uuid`, foreign keys `@db.Uuid`. The entity's `create()` sets the id; the default only covers seeds and Prisma Studio.
