import { useState, type SubmitEvent } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getLoginErrorMessage } from '../utils/getLoginErrorMessage';
import atysLogo from '../assets/atys-logo.png';

export function LoginPage() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setSubmitting(true);
    try {
      await login(identifier.trim(), password);
    } catch (err) {
      setError(getLoginErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-atys-background px-4">
      <div className="w-full max-w-sm rounded-2xl border border-atys-border bg-atys-surface p-8 shadow-sm">
        <div className="mb-4 flex justify-center">
          <img
            src={atysLogo}
            alt="ATYS Logo"
            className="h-20 w-20 object-contain"
          />
        </div>
        <h1 className="text-2xl font-bold text-atys-primary">ATYS Admin</h1>
        <p className="mt-1 text-sm text-atys-muted">
          Sign in to manage the platform.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="identifier"
              className="block text-sm font-medium text-atys-text"
            >
              Email or phone
            </label>
            <input
              id="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              disabled={submitting}
              className="mt-1 w-full rounded-lg border border-atys-border px-3 py-2 outline-none focus:border-atys-primary focus:ring-2 focus:ring-atys-primary/20 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-atys-text"
            >
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                className="w-full rounded-lg border border-atys-border px-3 py-2 pr-10 outline-none focus:border-atys-primary focus:ring-2 focus:ring-atys-primary/20 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-atys-muted hover:text-atys-text"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !identifier.trim() || !password}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-atys-primary px-4 py-2 font-medium text-white hover:bg-atys-primary-hover disabled:opacity-60"
          >
            {submitting && <Loader2 size={18} className="animate-spin" />}
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
