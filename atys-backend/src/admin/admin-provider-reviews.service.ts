import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ProviderReviewDecision,
  ProviderStatus,
} from '../generated/prisma/client.js';
import type { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class AdminProviderReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  approve(profileId: string, adminUserId: string) {
    const now = new Date();
    return this.transition({
      profileId,
      adminUserId,
      from: ProviderStatus.IN_QUEUE,
      decision: ProviderReviewDecision.APPROVED,
      data: {
        status: ProviderStatus.APPROVED,
        approvedAt: now,
        reviewedAt: now,
        rejectionReason: null,
      },
    });
  }

  reject(profileId: string, adminUserId: string, reason?: string) {
    return this.transition({
      profileId,
      adminUserId,
      from: ProviderStatus.IN_QUEUE,
      decision: ProviderReviewDecision.REJECTED,
      reason,
      data: {
        status: ProviderStatus.REJECTED,
        approvedAt: null,
        reviewedAt: new Date(),
        rejectionReason: reason ?? null,
      },
    });
  }

  resubmit(profileId: string, adminUserId: string) {
    return this.transition({
      profileId,
      adminUserId,
      from: ProviderStatus.REJECTED,
      decision: ProviderReviewDecision.RESUBMIT_REQUESTED,
      data: {
        status: ProviderStatus.PENDING,
        rejectionReason: null,
        submittedAt: null,
      },
    });
  }

  private async transition(args: {
    profileId: string;
    adminUserId: string;
    from: ProviderStatus;
    decision: ProviderReviewDecision;
    reason?: string;
    data: Prisma.ProviderProfileUpdateManyMutationInput;
  }) {
    const { profileId, adminUserId, from, decision, reason, data } = args;

    return this.prisma.$transaction(async (tx) => {
      const admin = await tx.user.findUnique({
        where: { id: adminUserId },
        select: { id: true, fullName: true },
      });
      if (!admin) {
        throw new UnauthorizedException('Admin account is unavailable.');
      }

      const profile = await tx.providerProfile.findUnique({
        where: { id: profileId },
        select: { id: true, user: { select: { id: true, fullName: true } } },
      });
      if (!profile) {
        throw new NotFoundException('Provider not found.');
      }

      const result = await tx.providerProfile.updateMany({
        where: { id: profileId, status: from },
        data,
      });
      if (result.count !== 1) {
        throw new ConflictException(
          'This application has changed status. Please refresh and try again.',
        );
      }

      await tx.providerReview.create({
        data: {
          providerProfileId: profile.id,
          providerUserId: profile.user.id,
          providerName: profile.user.fullName,
          decision,
          reason: reason ?? null,
          reviewedById: admin.id,
          reviewedByName: admin.fullName,
        },
      });

      return { id: profile.id, status: data.status };
    });
  }
}
