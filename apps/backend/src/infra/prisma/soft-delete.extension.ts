import { Prisma } from './generated/client';

/** Operations whose `where` gets `deletedAt: null` added automatically. */
const FILTERED = new Set([
  'findUnique',
  'findUniqueOrThrow',
  'findFirst',
  'findFirstOrThrow',
  'findMany',
  'count',
  'aggregate',
  'groupBy',
  'update',
  'updateMany',
  'updateManyAndReturn',
]);

/** The model delegate an overridden method is called on (the tx client inside a transaction). */
interface SoftDeletable {
  update(args: { where: unknown; data: { deletedAt: Date } }): Promise<unknown>;
  updateMany(args: { where?: unknown; data: { deletedAt: Date } }): Promise<unknown>;
}

/**
 * Soft delete for every model (all of them have `deletedAt`), invisible to repositories:
 * - `delete` / `deleteMany` set `deletedAt` instead of removing rows;
 * - reads and updates only see rows with `deletedAt: null`, so deleting twice is "not found".
 *
 * To include soft-deleted rows on purpose, pass `deletedAt: undefined` (or any
 * explicit `deletedAt` filter) in the `where`: an explicit value wins.
 *
 * Limitation: only the top-level model is filtered. Relations loaded with
 * `include` / `select`, and relation filters in `where`, are not.
 */
export const softDeleteExtension = Prisma.defineExtension((client) =>
  client
    .$extends({
      name: 'soft-delete-filter',
      query: {
        $allModels: {
          $allOperations({ operation, args, query }) {
            if (!FILTERED.has(operation)) return query(args);
            const { where } = args as { where?: Record<string, unknown> };
            return query({ ...args, where: { deletedAt: null, ...where } });
          },
        },
      },
    })
    .$extends({
      name: 'soft-delete',
      model: {
        $allModels: {
          // `this` is the delegate the call was made on, so a call on a transaction
          // client stays in that transaction.
          delete<T>(this: T, { where }: { where: Prisma.Args<T, 'delete'>['where'] }) {
            const delegate = Prisma.getExtensionContext(this) as unknown as SoftDeletable;
            return delegate.update({ where, data: { deletedAt: new Date() } }) as Promise<
              Prisma.Result<T, { where: typeof where }, 'delete'>
            >;
          },
          deleteMany<T>(this: T, args?: { where?: Prisma.Args<T, 'deleteMany'>['where'] }) {
            const delegate = Prisma.getExtensionContext(this) as unknown as SoftDeletable;
            return delegate.updateMany({
              where: args?.where,
              data: { deletedAt: new Date() },
            }) as Promise<Prisma.BatchPayload>;
          },
        },
      },
    }),
);
