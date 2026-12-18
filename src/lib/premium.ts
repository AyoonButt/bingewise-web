/**
 * Premium configuration shared by pricing and paywall surfaces.
 *
 * Billing is dark-launched: set NEXT_PUBLIC_PREMIUM=true only once the
 * checkout endpoint and store products are live. Until then the UI shows the
 * plans but never starts a purchase.
 */
export const PREMIUM_ENABLED = process.env.NEXT_PUBLIC_PREMIUM === "true";

export const PRO_MONTHLY_PRICE = "$3.99";
export const PRO_ANNUAL_PRICE = "$29.99";
export const PRO_ANNUAL_SAVINGS = "37%";
