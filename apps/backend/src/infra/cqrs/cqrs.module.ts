import { Global, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

/** Registers CommandBus / QueryBus / EventBus once for the whole app. */
@Global()
@Module({
  imports: [CqrsModule.forRoot()],
  exports: [CqrsModule],
})
export class AppCqrsModule {}
