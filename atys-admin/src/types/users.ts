import type { ProviderStatus } from './auth';

export type AccountRole = 'USER' | 'ADMIN';

export interface UserListItem {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  role: AccountRole;
  isActive: boolean;
  createdAt: string;
  providerProfile: { status: ProviderStatus } | null;
}

export interface UserListResponse {
  items: UserListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserListParams {
  page: number;
  pageSize: number;
  search?: string;
  isActive?: boolean;
  role?: AccountRole;
  joinedWithinDays?: number;
}
