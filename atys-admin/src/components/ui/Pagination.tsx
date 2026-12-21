import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({
  page,
  totalPages,
  total,
  onChange,
}: PaginationProps) {
  return (
    <div className="flex items-center justify-between border-t border-atys-border px-4 py-3 text-sm text-atys-muted">
      <span>
        {total} {total === 1 ? 'client' : 'clients'} · Page {page} of{' '}
        {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="rounded-lg border border-atys-border p-1.5 hover:bg-atys-background disabled:opacity-40"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="rounded-lg border border-atys-border p-1.5 hover:bg-atys-background disabled:opacity-40"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
