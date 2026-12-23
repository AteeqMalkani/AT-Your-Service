import { api } from './api';
import type {
  ProviderListParams,
  ProviderListResponse,
} from '../types/providers';

export async function getProviders(
  params: ProviderListParams,
): Promise<ProviderListResponse> {
  const { data } = await api.get<ProviderListResponse>('/admin/providers', {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      ...(params.search ? { search: params.search } : {}),
      ...(params.status ? { status: params.status } : {}),
    },
  });
  return data;
}
