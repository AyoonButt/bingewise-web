/**
 * Mirrors EntitlementSnapshotDto from REST-API. `pro` is the only flag clients
 * should branch on; status/source/expiresAt are for display and support.
 */
export interface EntitlementSnapshot {
  pro: boolean;
  status: "active" | "grace" | "expired" | "revoked" | "none";
  source: string | null;
  expiresAt: string | null;
  autoRenew: boolean;
  rcAppUserId: string;
}
