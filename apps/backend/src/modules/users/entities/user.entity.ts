import { v7 as uuidv7 } from 'uuid';
import { hashPassword, verifyPassword } from '@/infra/crypto';
import type { UserModel } from '@/infra/prisma';

/** What other modules see: no password hash, no behaviour. */
export interface IUser {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

/** Everything a user has. Only the entity (and its mapping) uses this. */
interface UserProps extends IUser {
  passwordHash: string;
}

export class UserEntity implements IUser {
  readonly id: string;
  readonly email: string;
  name: string;
  readonly createdAt: Date;
  /** Runtime-private: never shows up in JSON, logs or responses. */
  #passwordHash: string;

  private constructor(props: UserProps) {
    this.id = props.id;
    this.email = props.email;
    this.name = props.name;
    this.createdAt = props.createdAt;
    this.#passwordHash = props.passwordHash;
  }

  // ---- creation

  static async create(input: {
    email: string;
    name: string;
    password: string;
  }): Promise<UserEntity> {
    return new UserEntity({
      id: uuidv7(),
      email: input.email,
      name: input.name,
      passwordHash: await UserEntity.hashPassword(input.password),
      createdAt: new Date(),
    });
  }

  // ---- business logic

  static hashPassword(plain: string): Promise<string> {
    return hashPassword(plain);
  }

  verifyPassword(plain: string): Promise<boolean> {
    return verifyPassword(plain, this.#passwordHash);
  }

  // ---- mapping (Prisma row ⇄ entity), used by the repository only

  static fromModel(row: UserModel): UserEntity {
    return new UserEntity(row);
  }

  toModel(): UserProps {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
      passwordHash: this.#passwordHash,
      createdAt: this.createdAt,
    };
  }
}
