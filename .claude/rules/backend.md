---
paths:
  - 'apps/backend/**'
---

# Backend architecture

## Module shape

```
modules/users/
├─ users.module.ts        registers USERS_CONTROLLERS, USERS_REPOSITORIES, USERS_COMMAND_HANDLERS, USERS_QUERY_HANDLERS
├─ index.ts               PUBLIC API: UsersModule, public commands/queries, model types
├─ controllers/           index.ts + users.controller.ts
├─ models/                index.ts + user.model.ts (plain TS types)
├─ repositories/          index.ts + users.repository.ts
├─ commands/              index.ts + create-user/{create-user.command.ts, create-user.handler.ts}
└─ queries/               index.ts + get-user-by-id/{get-user-by-id.query.ts, get-user-by-id.handler.ts}
```

- Every folder exports through its `index.ts`. Inside the module, import across folders via the barrel: `from '../repositories'`, `from '../../models'`.
- The folder `index.ts` of `commands/`, `queries/`, `controllers/`, `repositories/` exports the classes **and** an array (`USERS_COMMAND_HANDLERS`, …) that the module file spreads into `providers` / `controllers`.
- Create only the folders a module needs (e.g. `health` has no repository).

## Controllers

- `@Controller()` with no prefix. Each method: `@Contract(route)` + `@Input()`, typed with `RouteInput<typeof route>` / `Promise<RouteOutput<typeof route>>`.
- The body is a single `this.commandBus.execute(...)` or `this.queryBus.execute(...)`. No services, repositories or logic.
- Never use Nest route/param decorators (`@Get`, `@Body`, …). ESLint blocks them.

## Commands & queries

- A command changes state (it may return the result). A query only reads.
- `class CreateUserCommand extends Command<User>` / `class GetUserByIdQuery extends Query<User>`. The generic is the result type, so `bus.execute()` is fully typed. Never pass generics to `execute`.
- The handler goes in its own file next to the command: `@CommandHandler(CreateUserCommand) class CreateUserHandler implements ICommandHandler<CreateUserCommand>`.
- Handlers hold the business logic. They may inject their own module's repositories, infra services (`StorageService`, `AppConfig`) and `CommandBus` / `QueryBus`.
- Errors: throw Nest HTTP exceptions (`NotFoundException`, `ConflictException`, `BadRequestException`, …). No result wrappers, and no try/catch just to log and rethrow.

## Repositories

- Repositories are the only classes that inject `PrismaService` (ESLint enforced). Import it from `infra/prisma`, never from `generated/`.
- They return module model types and map rows with a local `toX(row)` function. Inputs are plain model types, and `Prisma.*` types never leak out.
- A repository is listed in the module `providers` and is **never** exported: not in `@Module({ exports })` and not from the module `index.ts`.
- Name methods by intent (`findByEmail`, `markUploaded`), not generic CRUD for its own sake.

## Models

- `models/<name>.model.ts`: plain interfaces/types for the module (`User`, `CreateUserData`). No classes, no Prisma imports.

## Cross-module

- Import another module only via its `index.ts` (ESLint enforced).
- To read or change another module's data, dispatch the command or query it exports through the bus. Never reach into its repository.
- Export from `index.ts` only what other modules really need.
- `infra/` and `common/` never import from `modules/`.

## Transactions

There is **no transaction mechanism yet, on purpose**. If a feature needs atomic writes across tables or repositories, stop and brainstorm the approach with the user before writing code.

## Database

- After editing `prisma/schema.prisma`, run `pnpm db:migrate` with a descriptive `--name`. Commit the migration and never edit an applied one.
- The generated client lives in `infra/prisma/generated` (gitignored). Model types are re-exported from `infra/prisma` as `UserModel`, `FileModel`, …
