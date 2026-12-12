import { ConflictException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { User } from '../../models';
import { UsersRepository } from '../../repositories';
import { CreateUserCommand } from './create-user.command';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(private readonly users: UsersRepository) {}

  async execute({ data }: CreateUserCommand): Promise<User> {
    if (await this.users.findByEmail(data.email)) {
      throw new ConflictException(`User with email ${data.email} already exists`);
    }
    return this.users.create(data);
  }
}
