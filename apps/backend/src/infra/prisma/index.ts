// Public surface of the Prisma infra: import from here, never from ./generated directly.
// PrismaService / PrismaTx may only be used inside repositories (enforced by ESLint).
export { PrismaModule } from './prisma.module';
export { PrismaService } from './prisma.service';
export { PRISMA_DB, type PrismaDb } from './prisma-db';
export { PrismaTx } from './prisma-tx';
export { DatabaseHealth } from './database-health';
export { Transactional } from '@nestjs-cls/transactional';
export { Prisma } from './generated/client';
export type * from './generated/models';
export * from './generated/enums';
