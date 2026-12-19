import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { IUser } from '../../entities';
import { UsersRepository } from '../../repositories';
import { VerifyCredentialsQuery } from './verify-credentials.query';

@QueryHandler(VerifyCredentialsQuery)
export class VerifyCredentialsHandler implements IQueryHandler<VerifyCredentialsQuery> {
  constructor(private readonly users: UsersRepository) {}

  async execute({ email, password }: VerifyCredentialsQuery): Promise<IUser | null> {
    const user = await this.users.findByEmail(email);
    return user && (await user.verifyPassword(password)) ? user : null;
  }
}
