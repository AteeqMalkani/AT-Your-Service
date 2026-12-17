import {
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
  CheckCircle2,
  FileText,
  XCircle,
} from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { useAdminStats } from '../hooks/useAdminStats';
import { useAuth } from '../hooks/useAuth';

export function DashboardPage() {
  const { admin } = useAuth();
  const { stats, error, loading, reload } = useAdminStats();

  return (
    <div>
      <h1 className="text-2xl font-bold text-atys-text">
        Welcome, {admin?.fullName}
      </h1>
      <p className="mt-1 text-atys-muted">Platform overview.</p>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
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
          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-atys-muted">
            Users
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
              label="Active accounts"
              value={loading ? null : (stats?.users.active ?? null)}
              icon={ShieldCheck}
            />
            <StatCard
              label="Administrators"
              value={loading ? null : (stats?.users.admins ?? null)}
              icon={Users}
            />
          </div>

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-atys-muted">
            Providers
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total providers"
              value={loading ? null : (stats?.providers.total ?? null)}
              icon={Users}
            />
            <StatCard
              label="Verified"
              value={loading ? null : (stats?.providers.verified ?? null)}
              icon={CheckCircle2}
            />
            <StatCard
              label="Applications submitted"
              value={
                loading
                  ? null
                  : (stats?.providers.applicationsSubmitted ?? null)
              }
              icon={FileText}
            />
            <StatCard
              label="Rejected"
              value={loading ? null : (stats?.providers.rejected ?? null)}
              icon={XCircle}
            />
          </div>
        </>
      )}
    </div>
  );
}
