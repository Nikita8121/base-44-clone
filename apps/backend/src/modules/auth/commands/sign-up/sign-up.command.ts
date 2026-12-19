import { Command } from '@nestjs/cqrs';
import type { AuthResult } from '../../auth.types';

export interface SignUpData {
  name: string;
  email: string;
  password: string;
}

export class SignUpCommand extends Command<AuthResult> {
  constructor(public readonly data: SignUpData) {
    super();
  }
}
