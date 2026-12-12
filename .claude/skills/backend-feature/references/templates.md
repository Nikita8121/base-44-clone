# Templates

These templates use a `projects` module as the example. Replace `project` / `Project` / `PROJECTS` with your own names. Paths are relative to `apps/backend/src/modules/projects/` unless stated otherwise.

## Contract — `packages/contracts/src/projects.ts`

```ts
import { z } from 'zod';
import { DateSchema, IdParamsSchema } from './common';
import { defineContract, defineRoute } from './core';

export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: DateSchema,
});
export type Project = z.infer<typeof ProjectSchema>;

export const CreateProjectSchema = z.object({ name: z.string().trim().min(1).max(100) });
export type CreateProject = z.infer<typeof CreateProjectSchema>;

export const projectsContract = defineContract({
  list: defineRoute({ method: 'GET', path: '/projects', response: z.array(ProjectSchema) }),
  getById: defineRoute({
    method: 'GET',
    path: '/projects/:id',
    params: IdParamsSchema,
    response: ProjectSchema,
  }),
  create: defineRoute({
    method: 'POST',
    path: '/projects',
    body: CreateProjectSchema,
    response: ProjectSchema,
  }),
});
```

Then in `packages/contracts/src/index.ts`: `export * from './projects';` and `projects: projectsContract` inside `contract`.

## models/project.model.ts

```ts
export interface Project {
  id: string;
  name: string;
  createdAt: Date;
}

export interface CreateProjectData {
  name: string;
}
```

`models/index.ts`:

```ts
export type { CreateProjectData, Project } from './project.model';
```

## repositories/projects.repository.ts

```ts
import { Injectable } from '@nestjs/common';
import { PrismaService, type ProjectModel } from '../../../infra/prisma';
import type { CreateProjectData, Project } from '../models';

@Injectable()
export class ProjectsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Project | null> {
    const row = await this.prisma.project.findUnique({ where: { id } });
    return row ? toProject(row) : null;
  }

  async create(data: CreateProjectData): Promise<Project> {
    return toProject(await this.prisma.project.create({ data }));
  }
}

const toProject = (row: ProjectModel): Project => ({
  id: row.id,
  name: row.name,
  createdAt: row.createdAt,
});
```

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
import type { CreateProjectData, Project } from '../../models';

export class CreateProjectCommand extends Command<Project> {
  constructor(public readonly data: CreateProjectData) {
    super();
  }
}
```

## commands/create-project/create-project.handler.ts

```ts
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { Project } from '../../models';
import { ProjectsRepository } from '../../repositories';
import { CreateProjectCommand } from './create-project.command';

@CommandHandler(CreateProjectCommand)
export class CreateProjectHandler implements ICommandHandler<CreateProjectCommand> {
  constructor(private readonly projects: ProjectsRepository) {}

  execute({ data }: CreateProjectCommand): Promise<Project> {
    return this.projects.create(data);
  }
}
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
import type { Project } from '../../models';

export class GetProjectByIdQuery extends Query<Project> {
  constructor(public readonly id: string) {
    super();
  }
}
```

```ts
import { NotFoundException } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { Project } from '../../models';
import { ProjectsRepository } from '../../repositories';
import { GetProjectByIdQuery } from './get-project-by-id.query';

@QueryHandler(GetProjectByIdQuery)
export class GetProjectByIdHandler implements IQueryHandler<GetProjectByIdQuery> {
  constructor(private readonly projects: ProjectsRepository) {}

  async execute({ id }: GetProjectByIdQuery): Promise<Project> {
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
import { Contract, Input } from '../../../common/contract';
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
export type { Project } from './models';
```

## Using another module (cross-module)

```ts
import { QueryBus } from '@nestjs/cqrs';
import { GetUserByIdQuery } from '../../../users'; // the module's index.ts only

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
