import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AppConfig } from '@/infra/config';
import { AUTH_COMMAND_HANDLERS } from './commands';
import { AUTH_CONTROLLERS } from './controllers';
import { AuthGuard } from './guards';
import { ACCESS_TOKEN_TTL_DAYS } from './auth.types';
import { AUTH_QUERY_HANDLERS } from './queries';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [AppConfig],
      useFactory: (config: AppConfig) => ({
        secret: config.get('JWT_SECRET'),
        signOptions: { expiresIn: `${ACCESS_TOKEN_TTL_DAYS}d` },
      }),
    }),
  ],
  controllers: [...AUTH_CONTROLLERS],
  providers: [
    ...AUTH_COMMAND_HANDLERS,
    ...AUTH_QUERY_HANDLERS,
    // Every route requires a signed-in user unless marked @Public().
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AuthModule {}
