import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface TopBarProps {
  onMenuClick: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const { admin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-atys-border bg-atys-surface px-4 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="text-atys-muted hover:text-atys-text lg:hidden"
      >
        <Menu size={22} />
      </button>

      <div className="ml-auto flex items-center gap-4">
        <span className="text-sm text-atys-muted">{admin?.fullName}</span>

        <button
          type="button"
          onClick={() => void logout()}
          className="flex items-center gap-2 rounded-lg border border-atys-border px-3 py-1.5 text-sm font-medium text-atys-text hover:bg-atys-background"
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>
    </header>
  );
}
