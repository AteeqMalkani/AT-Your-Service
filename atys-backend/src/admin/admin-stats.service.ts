import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountRole, ProviderStatus } from '../generated/prisma/client.js';

export interface AdminStats {
  users: {
    total: number;
    active: number;
    inactive: number;
    admins: number;
  };
  providers: {
    pending: number;
    approved: number;
    rejected: number;
    available: number;
  };
}

@Injectable()
export class AdminStatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(): Promise<AdminStats> {
    const [total, active, admins, providersByStatus, available] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { isActive: true } }),
        this.prisma.user.count({ where: { role: AccountRole.ADMIN } }),
        this.prisma.providerProfile.groupBy({
          by: ['status'],
          _count: { _all: true },
        }),
        this.prisma.providerProfile.count({
          where: { status: ProviderStatus.APPROVED, isAvailable: true },
        }),
      ]);

    const countFor = (status: ProviderStatus): number =>
      providersByStatus.find((row) => row.status === status)?._count._all ?? 0;

    return {
      users: {
        total,
        active,
        inactive: total - active,
        admins,
      },
      providers: {
        pending: countFor(ProviderStatus.PENDING),
        approved: countFor(ProviderStatus.APPROVED),
        rejected: countFor(ProviderStatus.REJECTED),
        available,
      },
    };
  }
}
