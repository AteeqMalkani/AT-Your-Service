import {
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  Wrench,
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
              label="Active accounts"
              value={loading ? null : (stats?.users.active ?? null)}
              icon={UserCheck}
            />
            <StatCard
              label="Inactive accounts"
              value={loading ? null : (stats?.users.inactive ?? null)}
              icon={UserX}
            />
            <StatCard
              label="Administrators"
              value={loading ? null : (stats?.users.admins ?? null)}
              icon={ShieldCheck}
            />
          </div>

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-atys-muted">
            Providers
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Pending approval"
              value={loading ? null : (stats?.providers.pending ?? null)}
              icon={Clock}
            />
            <StatCard
              label="Approved"
              value={loading ? null : (stats?.providers.approved ?? null)}
              icon={CheckCircle2}
            />
            <StatCard
              label="Rejected"
              value={loading ? null : (stats?.providers.rejected ?? null)}
              icon={XCircle}
            />
            <StatCard
              label="Available now"
              value={loading ? null : (stats?.providers.available ?? null)}
              icon={Wrench}
            />
          </div>
        </>
      )}
    </div>
  );
}
