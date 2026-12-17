import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  AccountRole,
  ProviderReviewDecision,
} from '../generated/prisma/client.js';

@Injectable()
export class AdminProviderDeletionService {
  constructor(private readonly prisma: PrismaService) {}

  async deleteProfile(profileId: string, adminUserId: string) {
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
        select: {
          id: true,
          status: true,
          user: { select: { id: true, fullName: true, role: true } },
        },
      });
      if (!profile) {
        throw new NotFoundException('Provider not found.');
      }

      if (profile.user.role === AccountRole.ADMIN) {
        throw new ForbiddenException(
          "An administrator's provider profile cannot be deleted.",
        );
      }
      if (profile.user.id === admin.id) {
        throw new ForbiddenException(
          'You cannot delete your own provider profile.',
        );
      }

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

      const result = await tx.providerProfile.deleteMany({
        where: { id: profile.id },
      });
      if (result.count !== 1) {
        throw new NotFoundException('Provider not found.');
      }

      return { id: profile.id, deleted: true };
    });
  }
}
