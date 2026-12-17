import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AuthService } from '../auth/auth.service.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import {
  JwtAuthGuard,
  type AuthenticatedUser,
} from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

import { AdminStatsService } from './admin-stats.service.js';
import { AdminUsersService } from './admin-users.service.js';
import { AdminProvidersService } from './admin-providers.service.js';
import { AdminProviderReviewsService } from './admin-provider-reviews.service.js';
import { AdminProviderDeletionService } from './admin-provider-deletion.service.js';

import { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import { ListProvidersQueryDto } from './dto/list-providers-query.dto.js';
import { RejectProviderDto } from './dto/reject-provider.dto.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(
    private readonly authService: AuthService,
    private readonly adminStatsService: AdminStatsService,
    private readonly adminUsersService: AdminUsersService,
    private readonly adminProvidersService: AdminProvidersService,
    private readonly adminProviderReviewsService: AdminProviderReviewsService,
    private readonly adminProviderDeletionService: AdminProviderDeletionService,
  ) {}

  @Get('me')
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getProfile(user.userId);
  }

  @Get('stats')
  getStats() {
    return this.adminStatsService.getStats();
  }

  @Get('users')
  listUsers(@Query() query: ListUsersQueryDto) {
    return this.adminUsersService.list(query);
  }

  @Get('clients')
  listClients(@Query() query: ListUsersQueryDto) {
    return this.adminUsersService.listClients(query);
  }

  @Get('providers')
  listProviders(@Query() query: ListProvidersQueryDto) {
    return this.adminProvidersService.list(query);
  }

  @Get('providers/:id')
  getProvider(@Param('id') id: string) {
    return this.adminProvidersService.getById(id);
  }

  @Delete('providers/:id')
  deleteProvider(
    @Param('id') id: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.adminProviderDeletionService.deleteProfile(id, admin.userId);
  }

  @Post('providers/:id/approve')
  @HttpCode(200)
  approveProvider(
    @Param('id') id: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.adminProviderReviewsService.approve(id, admin.userId);
  }

  @Post('providers/:id/reject')
  @HttpCode(200)
  rejectProvider(
    @Param('id') id: string,
    @Body() body: RejectProviderDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.adminProviderReviewsService.reject(
      id,
      admin.userId,
      body.reason,
    );
  }

  @Post('providers/:id/resubmit')
  @HttpCode(200)
  resubmitProvider(
    @Param('id') id: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.adminProviderReviewsService.resubmit(id, admin.userId);
  }
}
