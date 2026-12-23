import type { ProviderStatus } from './auth';

export type { ProviderStatus };

export interface ProviderListItem {
  id: string;
  status: ProviderStatus;
  approvedAt: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
  };
}

export interface ProviderListResponse {
  items: ProviderListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProviderListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: ProviderStatus;
}
