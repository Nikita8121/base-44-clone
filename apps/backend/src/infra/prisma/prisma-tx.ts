import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import type { PrismaDb } from './prisma-db';

/**
 * What repositories inject to reach the database: `this.db.tx.user.findFirst(...)`.
 * `tx` is the active transaction client inside `@Transactional()`, otherwise the
 * extended Prisma client (soft delete applied either way). Only repositories may
 * use it (enforced by ESLint). Provided by `TransactionsModule` as an alias of
 * the plugin's `TransactionHost`.
 */
export class PrismaTx extends TransactionHost<TransactionalAdapterPrisma<PrismaDb>> {}
