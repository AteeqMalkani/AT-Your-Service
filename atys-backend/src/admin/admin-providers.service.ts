import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ProviderReviewDecision } from '../generated/prisma/client.js';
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

  async delete(profileId: string, adminUserId: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Load acting admin
      const admin = await tx.user.findUnique({
        where: { id: adminUserId },
        select: {
          id: true,
          fullName: true,
        },
      });

      if (!admin) {
        throw new UnauthorizedException('Admin account is unavailable.');
      }

      // 2. Load provider profile and associated user
      const profile = await tx.providerProfile.findUnique({
        where: { id: profileId },
        select: {
          id: true,
          status: true,
          user: {
            select: {
              id: true,
              fullName: true,
              role: true,
            },
          },
        },
      });

      if (!profile) {
        throw new NotFoundException('Provider not found.');
      }

      // 3. Prevent self-deletion
      if (profile.user.id === admin.id) {
        throw new ForbiddenException(
          'You cannot delete your own provider profile.',
        );
      }

      // 4. Prevent deleting another admin
      if (profile.user.role === 'ADMIN') {
        throw new ForbiddenException(
          'Admin profiles cannot be deleted through this endpoint.',
        );
      }

      // 5. Record deletion in history
      await tx.providerReview.create({
        data: {
          providerProfileId: profile.id,
          providerUserId: profile.user.id,
          providerName: profile.user.fullName,
          decision: ProviderReviewDecision.PROFILE_DELETED,
          reason: `Status at deletion: ${profile.status}`,
          reviewedById: admin.id,
          reviewedByName: admin.fullName,
        },
      });

      // 6. Delete only the provider profile
      const result = await tx.providerProfile.deleteMany({
        where: {
          id: profileId,
        },
      });

      // 7. Handle concurrent deletion
      if (result.count !== 1) {
        throw new NotFoundException('Provider not found.');
      }

      // 8. Return minimal response
      return {
        id: profileId,
        deleted: true,
      };
    });
  }
}
