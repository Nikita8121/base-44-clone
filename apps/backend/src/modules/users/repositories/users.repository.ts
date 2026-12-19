import { Injectable } from '@nestjs/common';
import { PrismaTx } from '@/infra/prisma';
import { UserEntity } from '../entities';

// Soft delete is handled by the Prisma soft-delete extension: `delete` sets
// `deletedAt`, and reads never see deleted rows.
@Injectable()
export class UsersRepository {
  constructor(private readonly db: PrismaTx) {}

  async findAll(): Promise<UserEntity[]> {
    const rows = await this.db.tx.user.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(UserEntity.fromModel);
  }

  async findById(id: string): Promise<UserEntity | null> {
    const row = await this.db.tx.user.findUnique({ where: { id } });
    return row ? UserEntity.fromModel(row) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const row = await this.db.tx.user.findFirst({ where: { email } });
    return row ? UserEntity.fromModel(row) : null;
  }

  async existsByEmail(email: string): Promise<boolean> {
    return (await this.db.tx.user.count({ where: { email } })) > 0;
  }

  async create(user: UserEntity): Promise<UserEntity> {
    return UserEntity.fromModel(await this.db.tx.user.create({ data: user.toModel() }));
  }

  async update(user: UserEntity): Promise<UserEntity> {
    const { id, ...data } = user.toModel();
    return UserEntity.fromModel(await this.db.tx.user.update({ where: { id }, data }));
  }
}
