import { apiClient } from "@/lib/api-client";

export type BillingInterval = "month" | "year";

/**
 * Web billing is Stripe-hosted: the backend creates a Checkout/Portal session
 * and the client only redirects to it. No card data ever touches the app.
 */
export async function createCheckoutSession(
  interval: BillingInterval
): Promise<string> {
  const res = await apiClient<{ url: string }>("/api/billing/checkout-session", {
    method: "POST",
    body: JSON.stringify({ interval }),
  });
  if (!res?.url) throw new Error("Billing returned no checkout URL");
  return res.url;
}

export async function createPortalSession(returnUrl?: string): Promise<string> {
  const res = await apiClient<{ url: string }>("/api/billing/portal-session", {
    method: "POST",
    body: JSON.stringify({ returnUrl }),
  });
  if (!res?.url) throw new Error("Billing returned no portal URL");
  return res.url;
}
