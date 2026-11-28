import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ContractResponseInterceptor } from './common/contract';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AppConfigModule } from './infra/config/app-config.module';
import { PrismaModule } from './infra/prisma';
import { StorageModule } from './infra/storage/storage.module';
import { FilesModule } from './modules/files/files.module';
import { HealthModule } from './modules/health/health.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    // infra
    AppConfigModule,
    PrismaModule,
    StorageModule,
    // features
    HealthModule,
    UsersModule,
    FilesModule,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: ContractResponseInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
