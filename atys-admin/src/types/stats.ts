export interface AdminStats {
  users: {
    total: number;
    active: number;
    inactive: number;
    admins: number;
  };
  providers: {
    pending: number;
    approved: number;
    rejected: number;
    available: number;
  };
}
