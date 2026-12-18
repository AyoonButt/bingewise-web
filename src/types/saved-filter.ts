export interface SavedFilter {
  id: number;
  name: string;
  /** Opaque criteria JSON; the Tracking tab owns its shape. */
  criteria: Record<string, unknown>;
  createdAt: string;
}
