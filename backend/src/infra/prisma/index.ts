// Public surface of the Prisma infra: import from here, never from ./generated directly.
export { PrismaModule } from './prisma.module';
export { PrismaService } from './prisma.service';
export { Prisma } from './generated/client';
export type * from './generated/models';
export * from './generated/enums';
