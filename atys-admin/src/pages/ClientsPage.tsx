import { RefreshCw, Search } from 'lucide-react';
import { Pagination } from '../components/ui/Pagination';
import { UsersTable } from '../components/ui/UsersTable';
import {
  useClients,
  type RoleFilter,
  type StatusFilter,
} from '../hooks/useClients';

const selectClass =
  'rounded-lg border border-atys-border bg-atys-surface px-3 py-2 text-sm outline-none focus:border-atys-primary';

export function ClientsPage() {
  const {
    data,
    error,
    loading,
    setPage,
    searchInput,
    setSearchInput,
    statusFilter,
    setStatusFilter,
    roleFilter,
    setRoleFilter,
    reload,
  } = useClients();

  return (
    <div>
      <h1 className="text-2xl font-bold text-atys-text">Clients</h1>
      <p className="mt-1 text-atys-muted">
        Accounts without a provider profile.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-atys-muted"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, email or phone"
            aria-label="Search clients"
            maxLength={100}
            className="w-full rounded-lg border border-atys-border bg-atys-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-atys-primary"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
          aria-label="Filter by role"
          className={selectClass}
        >
          <option value="all">All roles</option>
          <option value="USER">Users</option>
          <option value="ADMIN">Admins</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          aria-label="Filter by status"
          className={selectClass}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="mt-4 rounded-2xl border border-atys-border bg-atys-surface shadow-sm">
        {error ? (
          <div
            role="alert"
            className="flex items-center justify-between px-4 py-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-1.5 font-medium hover:bg-red-50"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        ) : !data ? (
          <p className="px-4 py-8 text-center text-atys-muted">Loading…</p>
        ) : data.items.length === 0 ? (
          <p className="px-4 py-8 text-center text-atys-muted">
            No clients match your filters.
          </p>
        ) : (
          <div className={loading ? 'opacity-60' : undefined}>
            <UsersTable users={data.items} />
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              onChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
