import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { useAdminStats } from '../hooks/useAdminStats';
import { useAuth } from '../hooks/useAuth';

export function DashboardPage() {
  const { admin } = useAuth();
  const { stats, error, loading, reload } = useAdminStats();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const initials = (admin?.fullName ?? 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const pendingApplications = stats?.providers.applicationsSubmitted ?? 0;
  const rejectedProviders = stats?.providers.rejected ?? 0;
  const verifiedProviders = stats?.providers.verified ?? 0;
  const activeAccounts = stats?.users.active ?? 0;
  const totalAdmins = stats?.users.admins ?? 0;

  return (
    <div className="space-y-6">
      {/* Header Card with Digital Clock & Admin Info */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-emerald-800 px-6 py-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            {formattedTime}
          </p>
          <p className="mt-0.5 text-sm font-medium text-emerald-100">
            {formattedDate}
          </p>
          <p className="mt-2 text-xs text-emerald-200/90">
            {greeting}, {admin?.fullName} • Platform overview
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-emerald-900">
            {initials}
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold leading-tight text-white">
              {admin?.fullName}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Administrator
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void reload()}
            className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-1.5 font-medium hover:bg-red-100"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {!error && (
        <>
          {/* 3 Main Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total accounts"
              value={loading ? null : (stats?.users.total ?? null)}
              icon={Users}
            />
            <StatCard
              label="Clients"
              value={loading ? null : (stats?.users.clients ?? null)}
              icon={UserCheck}
            />
            <StatCard
              label="Providers"
              value={loading ? null : (stats?.providers.total ?? null)}
              icon={Users}
            />
          </div>

          {/* Summary of Tasks */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-atys-text">
                  Summary of Tasks
                </h2>
                <p className="mt-0.5 text-xs uppercase tracking-wide text-atys-muted">
                  Tasks that need to be done
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 tabular-nums">
                {loading ? '—' : `${pendingApplications} pending`}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-3">
                  <FileText size={16} className="text-emerald-700" />
                  <span className="text-sm font-medium text-atys-text">
                    Review submitted provider applications
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${
                    pendingApplications > 0
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {loading
                    ? 'Loading...'
                    : pendingApplications > 0
                      ? `${pendingApplications} awaiting review`
                      : 'All caught up'}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={16} className="text-emerald-700" />
                  <span className="text-sm font-medium text-atys-text">
                    Verified providers
                  </span>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 tabular-nums">
                  {loading ? 'Loading...' : `${verifiedProviders} verified`}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={16} className="text-emerald-700" />
                  <span className="text-sm font-medium text-atys-text">
                    Active accounts & administrators
                  </span>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
                  {loading
                    ? 'Loading...'
                    : `${activeAccounts} active • ${totalAdmins} admins`}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-3">
                  <XCircle size={16} className="text-slate-500" />
                  <span className="text-sm font-medium text-atys-text">
                    Rejected provider applications
                  </span>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
                  {loading ? 'Loading...' : `${rejectedProviders} rejected`}
                </span>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
