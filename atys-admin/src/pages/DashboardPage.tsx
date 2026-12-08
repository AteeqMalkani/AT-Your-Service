import { useAuth } from '../hooks/useAuth';

export function DashboardPage() {
  const { admin, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-atys-background">
      <h1 className="text-2xl font-bold text-atys-primary">
        Dashboard (placeholder)
      </h1>
      <p className="text-atys-muted">Signed in as {admin?.fullName}</p>
      <button
        onClick={() => void logout()}
        className="rounded-lg bg-atys-primary px-4 py-2 text-white hover:bg-atys-primary-hover"
      >
        Log out
      </button>
    </div>
  );
}
