import { Query } from '@nestjs/cqrs';
import type { IUser } from '../../entities';

/** Resolves to the user when email + password match, otherwise `null`. */
export class VerifyCredentialsQuery extends Query<IUser | null> {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {
    super();
  }
}
