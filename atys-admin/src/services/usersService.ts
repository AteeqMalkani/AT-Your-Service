import { api } from './api';
import type { UserListParams, UserListResponse } from '../types/users';

export async function getUsers(
  params: UserListParams,
): Promise<UserListResponse> {
  const { data } = await api.get<UserListResponse>('/admin/users', {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      ...(params.search ? { search: params.search } : {}),
      ...(params.isActive !== undefined ? { isActive: params.isActive } : {}),
      ...(params.role ? { role: params.role } : {}),
    },
  });
  return data;
}
