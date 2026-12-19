import { Global, Module } from '@nestjs/common';
import { ClsPluginTransactional, TransactionHost } from '@nestjs-cls/transactional';
import { TransactionalAdapterPrisma } from '@nestjs-cls/transactional-adapter-prisma';
import { ClsModule } from 'nestjs-cls';
import { PRISMA_DB, PrismaModule, PrismaTx } from '@/infra/prisma';

/**
 * Ambient transactions: a handler marked `@Transactional()` runs in one DB
 * transaction, and every repository call inside it (via `PrismaTx`) joins it,
 * across modules and through the command/query bus.
 */
@Global()
@Module({
  imports: [
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
      plugins: [
        new ClsPluginTransactional({
          imports: [PrismaModule],
          adapter: new TransactionalAdapterPrisma({ prismaInjectionToken: PRISMA_DB }),
        }),
      ],
    }),
  ],
  // PrismaTx is a typed alias of the plugin's TransactionHost.
  providers: [{ provide: PrismaTx, useExisting: TransactionHost }],
  exports: [PrismaTx],
})
export class TransactionsModule {}
