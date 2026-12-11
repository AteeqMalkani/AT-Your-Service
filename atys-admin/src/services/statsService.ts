import { api } from './api';
import type { AdminStats } from '../types/stats';

export async function getAdminStats(): Promise<AdminStats> {
  const { data } = await api.get<AdminStats>('/admin/stats');
  return data;
}
