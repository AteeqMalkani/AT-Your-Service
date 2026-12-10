import { useAuth } from '../hooks/useAuth';

export function DashboardPage() {
  const { admin } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-bold text-atys-text">
        Welcome, {admin?.fullName}
      </h1>

      <p className="mt-1 text-atys-muted">
        Platform overview and management tools will appear here.
      </p>
    </div>
  );
}
