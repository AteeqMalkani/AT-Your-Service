import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-atys-text">Page not found</h1>
      <p className="mt-1 text-atys-muted">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-4 inline-block text-sm font-medium text-atys-primary hover:underline"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
