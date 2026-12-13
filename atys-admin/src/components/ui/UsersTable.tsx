import type { UserListItem } from '../../types/users';
import { Badge } from './Badge';

function providerBadge(user: UserListItem) {
  if (!user.providerProfile) return <span className="text-atys-muted">—</span>;
  const status = user.providerProfile.status;
  const tone =
    status === 'APPROVED' ? 'green' : status === 'PENDING' ? 'amber' : 'red';
  return <Badge tone={tone}>{status.toLowerCase()}</Badge>;
}

export function UsersTable({ users }: { users: UserListItem[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-atys-border text-atys-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Contact</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Provider</th>
            <th className="px-4 py-3 font-medium">Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.id}
              className="border-b border-atys-border last:border-0"
            >
              <td className="px-4 py-3 font-medium text-atys-text">
                {user.fullName}
              </td>
              <td className="px-4 py-3 text-atys-muted">
                {user.email ?? user.phone ?? '—'}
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
              <td className="px-4 py-3">{providerBadge(user)}</td>
              <td className="px-4 py-3 text-atys-muted">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
