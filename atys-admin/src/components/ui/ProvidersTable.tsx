import { Link } from 'react-router-dom';
import { Badge } from './Badge';
import type { ProviderListItem, ProviderStatus } from '../../types/providers';

interface ProvidersTableProps {
  items: ProviderListItem[];
  status: ProviderStatus | undefined;
  onDelete?: (provider: ProviderListItem) => void;
}

const STATUS_BADGE: Record<
  ProviderStatus,
  { label: string; tone: 'green' | 'blue' | 'amber' | 'red' | 'gray' }
> = {
  PENDING: { label: 'Not Submitted', tone: 'gray' },
  IN_QUEUE: { label: 'In Queue', tone: 'amber' },
  APPROVED: { label: 'Verified', tone: 'green' },
  REJECTED: { label: 'Rejected', tone: 'red' },
};

function formatDate(value: string | null) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}

export function ProvidersTable({
  items,
  status,
  onDelete,
}: ProvidersTableProps) {
  const isTotal = status === undefined;
  const isQueue = status === 'IN_QUEUE';
  const isApproved = status === 'APPROVED';
  const isRejected = status === 'REJECTED';

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        No providers found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
        <thead className="bg-gray-50 text-xs font-medium uppercase tracking-wider text-gray-500">
          <tr>
            <th className="px-4 py-3">ID</th>
            <th className="px-4 py-3">Name</th>

            {!isQueue && <th className="px-4 py-3">Email</th>}
            {!isQueue && <th className="px-4 py-3">Phone</th>}

            {isTotal && <th className="px-4 py-3">Status</th>}
            {isApproved && <th className="px-4 py-3">Approved Date</th>}
            {isRejected && <th className="px-4 py-3">Rejected Date</th>}
            {isRejected && <th className="px-4 py-3">Reason</th>}

            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {items.map((provider) => {
            const badge = STATUS_BADGE[provider.status];

            return (
              <tr key={provider.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600">
                  {provider.id.slice(0, 8)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                  {provider.user.fullName}
                </td>

                {!isQueue && (
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {provider.user.email ?? '—'}
                  </td>
                )}
                {!isQueue && (
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {provider.user.phone ?? '—'}
                  </td>
                )}

                {isTotal && (
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                  </td>
                )}
                {isApproved && (
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatDate(provider.approvedAt)}
                  </td>
                )}
                {isRejected && (
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatDate(provider.reviewedAt)}
                  </td>
                )}
                {isRejected && (
                  <td className="max-w-xs truncate px-4 py-3 text-gray-600">
                    {provider.rejectionReason ?? '—'}
                  </td>
                )}

                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      to={`/providers/${provider.id}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Details
                    </Link>

                    {isTotal && onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(provider)}
                        className="font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
