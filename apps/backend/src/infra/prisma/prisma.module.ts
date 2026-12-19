import { Global, Module } from '@nestjs/common';
import { DatabaseHealth } from './database-health';
import { createPrismaDb, PRISMA_DB } from './prisma-db';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [
    PrismaService,
    { provide: PRISMA_DB, inject: [PrismaService], useFactory: createPrismaDb },
    DatabaseHealth,
  ],
  exports: [PrismaService, PRISMA_DB, DatabaseHealth],
})
export class PrismaModule {}
