import { api } from './api';
import type { UserListParams, UserListResponse } from '../types/users';

async function fetchList(
  path: string,
  params: UserListParams,
): Promise<UserListResponse> {
  const { data } = await api.get<UserListResponse>(path, {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      ...(params.search ? { search: params.search } : {}),
      ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      ...(params.role ? { role: params.role } : {}),
      ...(params.joinedWithinDays !== undefined
        ? { joinedWithinDays: params.joinedWithinDays }
        : {}),
    },
  });
  return data;
}

export const getUsers = (params: UserListParams) =>
  fetchList('/admin/users', params);

export const getClients = (params: UserListParams) =>
  fetchList('/admin/clients', params);
