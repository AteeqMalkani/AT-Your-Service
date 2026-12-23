import { useEffect, useState } from 'react';
import { getProviders } from '../services/providersService';
import type { ProviderListResponse, ProviderStatus } from '../types/providers';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

export function useProviders(status: ProviderStatus | undefined) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [data, setData] = useState<ProviderListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // A different tab is a different list, so go back to page 1.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [status]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await getProviders({
          page,
          pageSize: PAGE_SIZE,
          search,
          status,
        });
        if (!cancelled) setData(result);
      } catch {
        if (!cancelled) setError('Could not load providers.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [page, search, status, reloadKey]);

  return {
    data,
    error,
    loading,
    page,
    setPage,
    searchInput,
    setSearchInput,
    reload: () => setReloadKey((key) => key + 1),
  };
}
