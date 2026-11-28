import { Injectable } from '@nestjs/common';
import { PrismaService, type UserModel } from '../../../infra/prisma';
import type { CreateUserData, User } from '../models';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<User[]> {
    const rows = await this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(toUser);
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? toUser(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? toUser(row) : null;
  }

  async create(data: CreateUserData): Promise<User> {
    return toUser(await this.prisma.user.create({ data }));
  }
}

const toUser = (row: UserModel): User => ({
  id: row.id,
  email: row.email,
  name: row.name,
  createdAt: row.createdAt,
});
