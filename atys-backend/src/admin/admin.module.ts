import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { AdminController } from './admin.controller.js';
import { AdminStatsService } from './admin-stats.service.js';

@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [AdminGuard, AdminStatsService],
})
export class AdminModule {}
