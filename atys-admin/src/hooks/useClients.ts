import { useEffect, useState } from 'react';
import { getClients } from '../services/usersService';
import type { AccountRole, UserListResponse } from '../types/users';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

export type StatusFilter = 'all' | 'active' | 'inactive';
export type RoleFilter = 'all' | AccountRole;

export function useClients() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [joinedWithinDays, setJoinedWithinDays] = useState<number | undefined>(
    undefined,
  );

  const [data, setData] = useState<UserListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  // Debounce: only update the real search term after typing pauses.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await getClients({
          page,
          pageSize: PAGE_SIZE,
          search,
          isActive:
            statusFilter === 'all' ? undefined : statusFilter === 'active',
          role: roleFilter === 'all' ? undefined : roleFilter,
          joinedWithinDays,
        });
        if (!cancelled) setData(result);
      } catch {
        if (!cancelled) setError('Could not load clients.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [page, search, statusFilter, roleFilter, joinedWithinDays, reloadKey]);

  return {
    data,
    error,
    loading,
    page,
    setPage,
    searchInput,
    setSearchInput,
    statusFilter,
    setStatusFilter: (value: StatusFilter) => {
      setStatusFilter(value);
      setPage(1);
    },
    roleFilter,
    setRoleFilter: (value: RoleFilter) => {
      setRoleFilter(value);
      setPage(1);
    },
    joinedWithinDays,
    setJoinedWithinDays: (value: number | undefined) => {
      setJoinedWithinDays(value);
      setPage(1);
    },
    reload: () => setReloadKey((key) => key + 1),
  };
}
