import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ContractResponseInterceptor } from './common/contract';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AppConfigModule } from './infra/config';
import { AppCqrsModule } from './infra/cqrs';
import { PrismaModule } from './infra/prisma';
import { StorageModule } from './infra/storage';
import { FilesModule } from './modules/files';
import { HealthModule } from './modules/health';
import { UsersModule } from './modules/users';

@Module({
  imports: [
    // infra
    AppConfigModule,
    AppCqrsModule,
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
