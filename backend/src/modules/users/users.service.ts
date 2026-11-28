import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateUser } from '@app/contracts';
import { PrismaService } from '../../infra/prisma';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async getById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async create(data: CreateUser) {
    const exists = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (exists) throw new ConflictException(`User with email ${data.email} already exists`);
    return this.prisma.user.create({ data });
  }
}
