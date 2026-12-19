import { Command } from '@nestjs/cqrs';
import type { IUser } from '../../entities';

export interface CreateUserInput {
  email: string;
  name: string;
  /** Plain password: hashed by the entity. */
  password: string;
}

export class CreateUserCommand extends Command<IUser> {
  constructor(public readonly data: CreateUserInput) {
    super();
  }
}
