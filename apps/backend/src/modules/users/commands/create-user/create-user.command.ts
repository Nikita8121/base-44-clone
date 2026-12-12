import { Command } from '@nestjs/cqrs';
import type { CreateUserData, User } from '../../models';

export class CreateUserCommand extends Command<User> {
  constructor(public readonly data: CreateUserData) {
    super();
  }
}
