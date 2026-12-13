import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountRole, ProviderStatus } from '../generated/prisma/client.js';

export interface AdminStats {
  users: {
    total: number;
    active: number;
    inactive: number;
    admins: number;
    clients: number;
  };
  providers: {
    total: number;
    verified: number;
    applicationsSubmitted: number;
    rejected: number;
  };
}

@Injectable()
export class AdminStatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(): Promise<AdminStats> {
    const [total, active, admins, providersByStatus, clients] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { isActive: true } }),
        this.prisma.user.count({ where: { role: AccountRole.ADMIN } }),
        this.prisma.providerProfile.groupBy({
          by: ['status'],
          _count: { _all: true },
        }),
        this.prisma.user.count({ where: { providerProfile: null } }),
      ]);

    const countFor = (status: ProviderStatus): number =>
      providersByStatus.find((row) => row.status === status)?._count._all ?? 0;

    return {
      users: {
        total,
        active,
        inactive: total - active,
        admins,
        clients,
      },
      providers: {
        total: providersByStatus.reduce((sum, row) => sum + row._count._all, 0),
        verified: countFor(ProviderStatus.APPROVED),
        applicationsSubmitted: countFor(ProviderStatus.IN_QUEUE),
        rejected: countFor(ProviderStatus.REJECTED),
      },
    };
  }
}
