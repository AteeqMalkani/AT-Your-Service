import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { ListUsersQueryDto } from './dto/list-users-query.dto.js';

@Injectable()
export class AdminUsersService {
  constructor(private readonly prisma: PrismaService) {}

  async listClients(query: ListUsersQueryDto) {
    return this.list(query, { providerProfile: null });
  }

  async list(query: ListUsersQueryDto, extraWhere: Prisma.UserWhereInput = {}) {
    const { page, pageSize, search, isActive, role, joinedWithinDays } = query;

    const cutoff = joinedWithinDays
      ? new Date(Date.now() - joinedWithinDays * 24 * 60 * 60 * 1000)
      : undefined;

    const where: Prisma.UserWhereInput = {
      ...extraWhere,
      ...(isActive !== undefined && { isActive }),
      ...(role && { role }),
      ...(cutoff && { createdAt: { gte: cutoff } }),
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          providerProfile: { select: { status: true } },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }
}
