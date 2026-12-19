import { PrismaService } from './prisma.service';
import { softDeleteExtension } from './soft-delete.extension';

/** The Prisma client repositories really use: PrismaService + the soft-delete extension. */
export const createPrismaDb = (prisma: PrismaService) => prisma.$extends(softDeleteExtension);
export type PrismaDb = ReturnType<typeof createPrismaDb>;

/** DI token of the extended client. */
export const PRISMA_DB = Symbol('PrismaDb');
