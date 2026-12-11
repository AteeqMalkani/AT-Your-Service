import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | null;
  icon: LucideIcon;
}

export function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-atys-border bg-atys-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-atys-muted">{label}</span>
        <Icon size={18} className="text-atys-primary" />
      </div>
      {value === null ? (
        <div className="mt-3 h-8 w-16 animate-pulse rounded bg-atys-border" />
      ) : (
        <p className="mt-3 text-3xl font-bold text-atys-text">{value}</p>
      )}
    </div>
  );
}
