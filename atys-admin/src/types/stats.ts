export interface AdminStats {
  users: {
    total: number;
    active: number;
    inactive: number;
    admins: number;
    clients: number;
  };
  providers: {
    total: number;
    verified: number;
    applicationsSubmitted: number;
    rejected: number;
  };
}
