# Templates

These templates use a `projects` module as the example. Replace `project` / `Project` / `PROJECTS` with your own names. Paths are relative to `apps/backend/src/modules/projects/` unless stated otherwise.

## Contract — `packages/contracts/src/projects.ts`

```ts
import { z } from 'zod';
import { DateSchema, IdParamsSchema } from './common';
import { defineContract, defineRoute } from './core';

export const ProjectSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  createdAt: DateSchema,
});
export type Project = z.infer<typeof ProjectSchema>;

export const CreateProjectSchema = z.object({ name: z.string().trim().min(1).max(100) });
export type CreateProject = z.infer<typeof CreateProjectSchema>;

/** Every route of this contract starts with this path. */
const BASE_PATH = '/projects';

export const projectsContract = defineContract({
  list: defineRoute({ method: 'GET', path: BASE_PATH, response: z.array(ProjectSchema) }),
  getById: defineRoute({
    method: 'GET',
    path: `${BASE_PATH}/:id`,
    params: IdParamsSchema,
    response: ProjectSchema,
  }),
  create: defineRoute({
    method: 'POST',
    path: BASE_PATH,
    body: CreateProjectSchema,
    response: ProjectSchema,
  }),
});
```

Then in `packages/contracts/src/index.ts`: `export * from './projects';` and `projects: projectsContract` inside `contract`.

## Prisma model — `apps/backend/prisma/schema.prisma`

```prisma
model Project {
  id        String    @id @default(uuid(7)) @db.Uuid
  name      String
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?
}
```

## entities/project.entity.ts

```ts
import { v7 as uuidv7 } from 'uuid';
import type { ProjectModel } from '@/infra/prisma';

/** What other modules see. */
export interface IProject {
  id: string;
  name: string;
  createdAt: Date;
}

export class ProjectEntity implements IProject {
  readonly id: string;
  name: string;
  readonly createdAt: Date;

  private constructor(props: IProject) {
    this.id = props.id;
    this.name = props.name;
    this.createdAt = props.createdAt;
  }

  // ---- creation

  static create(input: { name: string }): ProjectEntity {
    return new ProjectEntity({ id: uuidv7(), name: input.name, createdAt: new Date() });
  }

  // ---- business logic

  rename(name: string): void {
    this.name = name;
  }

  // ---- mapping (Prisma row ⇄ entity), used by the repository only

  static fromModel(row: ProjectModel): ProjectEntity {
    return new ProjectEntity(row);
  }

  toModel(): IProject {
    return { id: this.id, name: this.name, createdAt: this.createdAt };
  }
}
```

If the entity holds more than its interface (a secret, internal state), give the constructor a private `ProjectProps extends IProject` type, and keep secrets in `#fields` (see `users/entities/user.entity.ts`).

`entities/index.ts`:

```ts
export { type IProject, ProjectEntity } from './project.entity';
```

## repositories/projects.repository.ts

```ts
import { Injectable } from '@nestjs/common';
import { PrismaTx } from '@/infra/prisma';
import { ProjectEntity } from '../entities';

// `this.db.tx` joins the active @Transactional() transaction, if any.
// Soft delete is automatic (Prisma extension): `delete` sets `deletedAt`,
// and reads never see deleted rows.
@Injectable()
export class ProjectsRepository {
  constructor(private readonly db: PrismaTx) {}

  async findById(id: string): Promise<ProjectEntity | null> {
    const row = await this.db.tx.project.findUnique({ where: { id } });
    return row ? ProjectEntity.fromModel(row) : null;
  }

  async create(project: ProjectEntity): Promise<ProjectEntity> {
    return ProjectEntity.fromModel(await this.db.tx.project.create({ data: project.toModel() }));
  }

  async update(project: ProjectEntity): Promise<ProjectEntity> {
    const { id, ...data } = project.toModel();
    return ProjectEntity.fromModel(await this.db.tx.project.update({ where: { id }, data }));
  }

  async delete(id: string): Promise<void> {
    await this.db.tx.project.delete({ where: { id } });
  }
}
```

Add only the methods something uses. Types only the repository needs go in `repositories/projects.repository.types.ts`.

`repositories/index.ts`:

```ts
// Module-internal. Never re-export from the module's root index.ts.
import { ProjectsRepository } from './projects.repository';

export { ProjectsRepository };
export const PROJECTS_REPOSITORIES = [ProjectsRepository];
```

## commands/create-project/create-project.command.ts

```ts
import { Command } from '@nestjs/cqrs';
import type { IProject } from '../../entities';

export interface CreateProjectInput {
  name: string;
}

export class CreateProjectCommand extends Command<IProject> {
  constructor(public readonly data: CreateProjectInput) {
    super();
  }
}
```

## commands/create-project/create-project.handler.ts

```ts
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { type IProject, ProjectEntity } from '../../entities';
import { ProjectsRepository } from '../../repositories';
import { CreateProjectCommand } from './create-project.command';

@CommandHandler(CreateProjectCommand)
export class CreateProjectHandler implements ICommandHandler<CreateProjectCommand> {
  constructor(private readonly projects: ProjectsRepository) {}

  execute({ data }: CreateProjectCommand): Promise<IProject> {
    return this.projects.create(ProjectEntity.create(data));
  }
}
```

A command that changes an existing row loads the entity, calls its methods, and writes it back:

```ts
const project = await this.projects.findById(id);
if (!project) throw new NotFoundException(`Project ${id} not found`);
project.rename(name);
return this.projects.update(project);
```

`commands/index.ts`:

```ts
import { CreateProjectCommand } from './create-project/create-project.command';
import { CreateProjectHandler } from './create-project/create-project.handler';

export { CreateProjectCommand };
export const PROJECTS_COMMAND_HANDLERS = [CreateProjectHandler];
```

## queries/get-project-by-id/get-project-by-id.query.ts + handler

```ts
import { Query } from '@nestjs/cqrs';
import type { IProject } from '../../entities';

export class GetProjectByIdQuery extends Query<IProject> {
  constructor(public readonly id: string) {
    super();
  }
}
```

```ts
import { NotFoundException } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { IProject } from '../../entities';
import { ProjectsRepository } from '../../repositories';
import { GetProjectByIdQuery } from './get-project-by-id.query';

@QueryHandler(GetProjectByIdQuery)
export class GetProjectByIdHandler implements IQueryHandler<GetProjectByIdQuery> {
  constructor(private readonly projects: ProjectsRepository) {}

  async execute({ id }: GetProjectByIdQuery): Promise<IProject> {
    const project = await this.projects.findById(id);
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    return project;
  }
}
```

`queries/index.ts` follows the same pattern as `commands/index.ts` (`PROJECTS_QUERY_HANDLERS`).

## controllers/projects.controller.ts

```ts
import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { contract, type RouteInput, type RouteOutput } from '@app/contracts';
import { Contract, Input } from '@/common/contract';
import { CreateProjectCommand } from '../commands';
import { GetProjectByIdQuery } from '../queries';

const c = contract.projects;

@Controller()
export class ProjectsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Contract(c.getById)
  getById(
    @Input() { params }: RouteInput<typeof c.getById>,
  ): Promise<RouteOutput<typeof c.getById>> {
    return this.queryBus.execute(new GetProjectByIdQuery(params.id));
  }

  @Contract(c.create)
  create(@Input() { body }: RouteInput<typeof c.create>): Promise<RouteOutput<typeof c.create>> {
    return this.commandBus.execute(new CreateProjectCommand(body));
  }
}
```

`controllers/index.ts`:

```ts
import { ProjectsController } from './projects.controller';

export { ProjectsController };
export const PROJECTS_CONTROLLERS = [ProjectsController];
```

## projects.module.ts + index.ts

```ts
import { Module } from '@nestjs/common';
import { PROJECTS_COMMAND_HANDLERS } from './commands';
import { PROJECTS_CONTROLLERS } from './controllers';
import { PROJECTS_QUERY_HANDLERS } from './queries';
import { PROJECTS_REPOSITORIES } from './repositories';

@Module({
  controllers: [...PROJECTS_CONTROLLERS],
  providers: [...PROJECTS_REPOSITORIES, ...PROJECTS_COMMAND_HANDLERS, ...PROJECTS_QUERY_HANDLERS],
})
export class ProjectsModule {}
```

```ts
// Public API of the projects module. Other modules may import ONLY from here.
// Never export repositories or handlers.
export { ProjectsModule } from './projects.module';
export { GetProjectByIdQuery } from './queries';
export type { IProject } from './entities';
```

## Using another module (cross-module)

```ts
import { QueryBus } from '@nestjs/cqrs';
import { GetUserByIdQuery } from '@/modules/users'; // the module's index.ts only

constructor(private readonly queryBus: QueryBus) {}

const owner = await this.queryBus.execute(new GetUserByIdQuery(ownerId)); // typed as User
```

## Web hook — `apps/web/src/pages/projects/api/projects.ts`

```ts
import { contract, type CreateProject } from '@app/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { call } from '@/shared/api';

const c = contract.projects;
export const projectsKeys = { all: ['projects'] as const };

export const useProjects = () =>
  useQuery({ queryKey: projectsKeys.all, queryFn: () => call(c.list) });

export const useCreateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProject) => call(c.create, { body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: projectsKeys.all }),
  });
};
```
