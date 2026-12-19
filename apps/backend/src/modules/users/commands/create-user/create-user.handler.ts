import { ConflictException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { type IUser, UserEntity } from '../../entities';
import { UsersRepository } from '../../repositories';
import { CreateUserCommand } from './create-user.command';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(private readonly users: UsersRepository) {}

  async execute({ data }: CreateUserCommand): Promise<IUser> {
    if (await this.users.existsByEmail(data.email)) {
      throw new ConflictException(`User with email ${data.email} already exists`);
    }
    return this.users.create(await UserEntity.create(data));
  }
}
