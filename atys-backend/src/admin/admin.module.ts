import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { AdminController } from './admin.controller.js';
import { AdminStatsService } from './admin-stats.service.js';
import { AdminUsersService } from './admin-users.service.js';
import { AdminProvidersService } from './admin-providers.service.js';
import { AdminProviderReviewsService } from './admin-provider-reviews.service.js';
import { AdminProviderDeletionService } from './admin-provider-deletion.service.js';

@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [
    AdminGuard,
    AdminStatsService,
    AdminUsersService,
    AdminProvidersService,
    AdminProviderReviewsService,
    AdminProviderDeletionService,
  ],
})
export class AdminModule {}
