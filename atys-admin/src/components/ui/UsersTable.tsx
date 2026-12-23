import { Mail, Phone } from 'lucide-react';
import type { UserListItem } from '../../types/users';
import { Badge } from './Badge';

const AVATAR_COLORS = [
  'bg-cyan-500',
  'bg-blue-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-emerald-500',
  'bg-indigo-500',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (!parts[0]) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function UsersTable({ users }: { users: UserListItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-atys-border bg-slate-50/40 text-xs uppercase tracking-wider text-atys-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Contact</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-atys-border">
          {users.map((user) => (
            <tr
              key={user.id}
              className="transition-colors hover:bg-slate-50/70"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${getAvatarColor(user.fullName)}`}
                  >
                    {getInitials(user.fullName)}
                  </div>
                  <span className="font-medium text-atys-text">
                    {user.fullName}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-atys-muted">
                {user.email ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail size={14} className="shrink-0 text-slate-400" />
                    {user.email}
                  </span>
                ) : user.phone ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone size={14} className="shrink-0 text-slate-400" />
                    {user.phone}
                  </span>
                ) : (
                  '—'
                )}
              </td>
              <td className="px-4 py-3">
                <Badge tone={user.role === 'ADMIN' ? 'blue' : 'gray'}>
                  {user.role === 'ADMIN' ? 'Admin' : 'User'}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Badge tone={user.isActive ? 'green' : 'red'}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              <td className="px-4 py-3 text-atys-muted tabular-nums">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
