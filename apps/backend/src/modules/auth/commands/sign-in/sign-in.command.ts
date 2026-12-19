import { Command } from '@nestjs/cqrs';
import type { AuthResult } from '../../auth.types';

export class SignInCommand extends Command<AuthResult> {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {
    super();
  }
}
