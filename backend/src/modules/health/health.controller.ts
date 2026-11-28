import { Controller } from '@nestjs/common';
import { contract, type RouteOutput } from '@app/contracts';
import { Contract } from '../../common/contract';
import { PrismaService } from '../../infra/prisma';

const c = contract.health;

@Controller()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Contract(c.check)
  async check(): Promise<RouteOutput<typeof c.check>> {
    const db = await this.prisma.$queryRaw`SELECT 1`.then(
      () => 'up' as const,
      () => 'down' as const,
    );
    return { status: 'ok', db };
  }
}
