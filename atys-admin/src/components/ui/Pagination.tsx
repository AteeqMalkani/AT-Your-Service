import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onChange: (page: number) => void;
  itemLabel?: string;
  itemLabelPlural?: string;
}

export function Pagination({
  page,
  totalPages,
  total,
  onChange,
  itemLabel = 'client',
  itemLabelPlural,
}: PaginationProps) {
  const pluralLabel = itemLabelPlural ?? `${itemLabel}s`;
  const safeTotalPages = Math.max(totalPages, 1);

  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-atys-muted">
      <span className="tabular-nums">
        <span className="font-medium text-atys-text">{total}</span>{' '}
        {total === 1 ? itemLabel : pluralLabel} · Page{' '}
        <span className="font-medium text-atys-text">{page}</span> of{' '}
        <span className="font-medium text-atys-text">{safeTotalPages}</span>
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-atys-text shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= safeTotalPages}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-atys-text shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
