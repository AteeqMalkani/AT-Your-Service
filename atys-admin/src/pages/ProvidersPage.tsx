import {
  BadgeCheck,
  Briefcase,
  Clock,
  RefreshCw,
  Search,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pagination } from '../components/ui/Pagination';
import { ProvidersTable } from '../components/ui/ProvidersTable';
import { useAdminStats } from '../hooks/useAdminStats';
import { useProviders } from '../hooks/useProviders';
import type { ProviderListItem, ProviderStatus } from '../types/providers';

function parseStatus(raw: string | null): ProviderStatus | undefined {
  if (raw === 'APPROVED' || raw === 'IN_QUEUE' || raw === 'REJECTED') {
    return raw;
  }
  return undefined;
}

export function ProvidersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = parseStatus(searchParams.get('status'));

  const { stats } = useAdminStats();
  const { data, error, loading, page, setPage, searchInput, setSearchInput } =
    useProviders(status);

  function selectStatus(next: ProviderStatus | undefined) {
    if (next) {
      setSearchParams({ status: next });
    } else {
      setSearchParams({});
    }
  }

  function handleDelete(provider: ProviderListItem) {
    // Delete confirmation/API wiring will be added in the next step.
    console.log('Delete provider:', provider.id);
  }

  const hasFilters = searchInput.trim().length > 0 || status !== undefined;

  const clearFilters = () => {
    setSearchInput('');
    selectStatus(undefined);
  };

  const cards: Array<{
    label: string;
    subtitle: string;
    value: number | undefined;
    status: ProviderStatus | undefined;
    icon: ReactNode;
    iconBg: string;
    activeClass: string;
  }> = [
    {
      label: 'Total',
      subtitle: 'All provider accounts',
      value: stats?.providers?.total,
      status: undefined,
      icon: <Users size={16} />,
      iconBg: 'bg-indigo-50 text-indigo-600',
      activeClass:
        'border-indigo-400 bg-indigo-50/40 ring-1 ring-indigo-400/30',
    },
    {
      label: 'Verified',
      subtitle: 'Approved & live',
      value: stats?.providers?.verified,
      status: 'APPROVED',
      icon: <BadgeCheck size={16} />,
      iconBg: 'bg-emerald-50 text-emerald-600',
      activeClass:
        'border-emerald-400 bg-emerald-50/40 ring-1 ring-emerald-400/30',
    },
    {
      label: 'Applications Submitted',
      subtitle: 'Pending review',
      value: stats?.providers?.applicationsSubmitted,
      status: 'IN_QUEUE',
      icon: <Clock size={16} />,
      iconBg: 'bg-amber-50 text-amber-600',
      activeClass: 'border-amber-400 bg-amber-50/40 ring-1 ring-amber-400/30',
    },
    {
      label: 'Rejected',
      subtitle: 'Declined applications',
      value: stats?.providers?.rejected,
      status: 'REJECTED',
      icon: <XCircle size={16} />,
      iconBg: 'bg-rose-50 text-rose-600',
      activeClass: 'border-rose-400 bg-rose-50/40 ring-1 ring-rose-400/30',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-atys-text">
              Providers
            </h1>
            {stats?.providers?.total !== undefined && (
              <span className="inline-flex items-center rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums">
                {stats.providers.total} total
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-atys-muted">
            Review applications, verified providers, and rejected accounts.
          </p>
        </div>
      </div>

      {/* Clickable Summary / Filter Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const isActive = status === card.status;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => selectStatus(card.status)}
              className={`cursor-pointer rounded-2xl border p-5 text-left shadow-sm transition hover:shadow-md ${
                isActive
                  ? card.activeClass
                  : 'border-slate-200/80 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-atys-muted">
                  {card.label}
                </span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  {card.icon}
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-atys-text tabular-nums">
                {card.value ?? '—'}
              </p>
              <p className="mt-1 text-xs text-atys-muted">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Main Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {/* Integrated Search Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-atys-muted"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, email, or phone..."
              aria-label="Search providers"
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

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1 self-start rounded-xl px-2.5 py-2 text-xs font-medium text-atys-muted transition hover:bg-slate-200/70 hover:text-atys-text sm:self-auto"
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>

        {/* Content States */}
        {error ? (
          <div
            role="alert"
            className="bg-red-50/70 px-6 py-5 text-sm text-red-700"
          >
            {error}
          </div>
        ) : loading && !data ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <RefreshCw size={22} className="animate-spin text-emerald-700" />
            <p className="mt-3 text-sm font-medium text-atys-muted">
              Loading providers...
            </p>
          </div>
        ) : data && data.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Briefcase size={22} />
            </div>
            <p className="mt-3 text-sm font-semibold text-atys-text">
              No providers found
            </p>
            <p className="mt-1 text-xs text-atys-muted">
              {hasFilters
                ? 'Try adjusting your search or selected status filter.'
                : 'Provider accounts and applications will appear here.'}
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
        ) : data ? (
          <div className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
            <ProvidersTable
              items={data.items}
              status={status}
              onDelete={handleDelete}
            />
            <div className="border-t border-slate-100 bg-slate-50/30">
              <Pagination
                page={page}
                total={data.total}
                totalPages={data.totalPages}
                onChange={setPage}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
