import {
  CalendarPlus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useMemo } from 'react';
import { Pagination } from '../components/ui/Pagination';
import { UsersTable } from '../components/ui/UsersTable';
import {
  useClients,
  type RoleFilter,
  type StatusFilter,
} from '../hooks/useClients';

const selectClass =
  'cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-atys-text outline-none transition hover:border-slate-300 focus:border-atys-primary focus:ring-2 focus:ring-atys-primary/15';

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
    joinedWithinDays,
    setJoinedWithinDays,
    reload,
  } = useClients();

  const hasFilters =
    searchInput.trim().length > 0 ||
    roleFilter !== 'all' ||
    statusFilter !== 'all' ||
    joinedWithinDays !== undefined;

  const clearFilters = () => {
    setSearchInput('');
    setRoleFilter('all');
    setStatusFilter('all');
    setJoinedWithinDays(undefined);
  };

  // Compute quick stats directly from the loaded data
  const stats = useMemo(() => {
    if (!data) return null;
    const items = data.items ?? [];
    const now = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    const activeCount = items.filter((u: any) =>
      typeof u.isActive === 'boolean'
        ? u.isActive
        : String(u.status ?? '').toLowerCase() === 'active',
    ).length;

    const adminCount = items.filter(
      (u: any) => String(u.role ?? '').toUpperCase() === 'ADMIN',
    ).length;

    const recentCount = items.filter((u: any) => {
      const created = u.createdAt ?? u.joinedAt;
      if (!created) return false;
      return now - new Date(created).getTime() <= thirtyDaysMs;
    }).length;

    return {
      total: data.total,
      activeCount,
      adminCount,
      recentCount,
    };
  }, [data]);

  const isAllActive =
    roleFilter === 'all' &&
    statusFilter === 'all' &&
    joinedWithinDays === undefined;
  const isActiveOnly = statusFilter === 'active';
  const isAdminOnly = roleFilter === 'ADMIN';
  const isRecentOnly = joinedWithinDays === 30;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-atys-text">
              Clients
            </h1>
            {data && (
              <span className="inline-flex items-center rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums">
                {data.total} total
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-atys-muted">
            Accounts without a provider profile.
          </p>
        </div>

        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-atys-text shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            size={15}
            className={loading ? 'animate-spin' : undefined}
          />
          Refresh
        </button>
      </div>

      {/* Clickable Summary KPI Cards */}
      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => {
              setRoleFilter('all');
              setStatusFilter('all');
              setJoinedWithinDays(undefined);
            }}
            className={`cursor-pointer rounded-2xl border p-5 text-left shadow-sm transition hover:shadow-md ${
              isAllActive
                ? 'border-indigo-400 bg-indigo-50/40 ring-1 ring-indigo-400/30'
                : 'border-slate-200/80 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-atys-muted">
                Total Clients
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Users size={16} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-atys-text tabular-nums">
              {stats.total}
            </p>
            <p className="mt-1 text-xs text-atys-muted">Registered accounts</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoleFilter('all');
              setStatusFilter('active');
              setJoinedWithinDays(undefined);
            }}
            className={`cursor-pointer rounded-2xl border p-5 text-left shadow-sm transition hover:shadow-md ${
              isActiveOnly
                ? 'border-emerald-400 bg-emerald-50/40 ring-1 ring-emerald-400/30'
                : 'border-slate-200/80 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-atys-muted">
                Active (this page)
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <UserCheck size={16} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-atys-text tabular-nums">
              {stats.activeCount}
            </p>
            <p className="mt-1 text-xs text-emerald-600">
              {data && data.items.length > 0
                ? `${Math.round((stats.activeCount / data.items.length) * 100)}% active`
                : 'No records'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoleFilter('ADMIN');
              setStatusFilter('all');
              setJoinedWithinDays(undefined);
            }}
            className={`cursor-pointer rounded-2xl border p-5 text-left shadow-sm transition hover:shadow-md ${
              isAdminOnly
                ? 'border-blue-400 bg-blue-50/40 ring-1 ring-blue-400/30'
                : 'border-slate-200/80 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-atys-muted">
                Admin Roles
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <ShieldCheck size={16} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-atys-text tabular-nums">
              {stats.adminCount}
            </p>
            <p className="mt-1 text-xs text-atys-muted">On current page</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoleFilter('all');
              setStatusFilter('all');
              setJoinedWithinDays(30);
            }}
            className={`cursor-pointer rounded-2xl border p-5 text-left shadow-sm transition hover:shadow-md ${
              isRecentOnly
                ? 'border-amber-400 bg-amber-50/40 ring-1 ring-amber-400/30'
                : 'border-slate-200/80 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-atys-muted">
                Joined Recently
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <CalendarPlus size={16} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-atys-text tabular-nums">
              {stats.recentCount}
            </p>
            <p className="mt-1 text-xs text-atys-muted">Last 30 days</p>
          </button>
        </div>
      )}

      {/* Main Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {/* Integrated Filter Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-atys-muted"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email or phone..."
              aria-label="Search clients"
              maxLength={100}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-9 text-sm text-atys-text outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-atys-primary focus:ring-2 focus:ring-atys-primary/15"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 transition hover:text-slate-600"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-atys-muted transition hover:bg-slate-200/70 hover:text-atys-text"
              >
                <X size={14} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Content States */}
        {error ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-between gap-3 bg-red-50/70 px-6 py-5 text-sm text-red-700 sm:flex-row"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-white px-3.5 py-1.5 font-medium text-red-700 transition hover:bg-red-50"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        ) : !data ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <RefreshCw size={22} className="animate-spin text-emerald-700" />
            <p className="mt-3 text-sm font-medium text-atys-muted">
              Loading clients...
            </p>
          </div>
        ) : data.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Users size={22} />
            </div>
            <p className="mt-3 text-sm font-semibold text-atys-text">
              No clients found
            </p>
            <p className="mt-1 text-xs text-atys-muted">
              {hasFilters
                ? 'Try adjusting your search or filter criteria.'
                : 'Client accounts will appear here once registered.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-atys-text transition hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
            <UsersTable users={data.items} />
            <div className="border-t border-slate-100 bg-slate-50/30">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                onChange={setPage}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
