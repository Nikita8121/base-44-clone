// Public surface of the Prisma infra: import from here, never from ./generated directly.
// PrismaService may only be used inside repositories (enforced by ESLint).
export { PrismaModule } from './prisma.module';
export { PrismaService } from './prisma.service';
export { DatabaseHealth } from './database-health';
export { Prisma } from './generated/client';
export type * from './generated/models';
export * from './generated/enums';
