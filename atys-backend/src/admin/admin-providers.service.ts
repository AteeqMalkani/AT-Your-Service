import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { ListProvidersQueryDto } from './dto/list-providers-query.dto.js';

@Injectable()
export class AdminProvidersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListProvidersQueryDto) {
    const { page, pageSize, search, status } = query;

    const where: Prisma.ProviderProfileWhereInput = {
      ...(status && { status }),
      ...(search && {
        user: {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search } },
          ],
        },
      }),
    };

    const [rows, total] = await Promise.all([
      this.prisma.providerProfile.findMany({
        where,
        select: {
          id: true,
          status: true,
          approvedAt: true,
          reviewedAt: true,
          rejectionReason: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.providerProfile.count({ where }),
    ]);

    return {
      items: rows.map(({ user, ...profile }) => ({
        ...profile,
        user,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  async getById(id: string) {
    const profile = await this.prisma.providerProfile.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        submittedAt: true,
        approvedAt: true,
        reviewedAt: true,
        rejectionReason: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Provider not found.');
    }

    const history = await this.prisma.providerReview.findMany({
      where: { providerProfileId: id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        decision: true,
        reason: true,
        reviewedByName: true,
        createdAt: true,
      },
    });

    return { ...profile, history };
  }
}
