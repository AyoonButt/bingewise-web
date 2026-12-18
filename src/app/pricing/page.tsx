import type { Metadata } from "next";
import { PricingClient } from "./pricing-client";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "BingeWise is free for discovery, watchlists, tracking and alerts. BingeWise Pro adds ad-free browsing, stats, alert controls, list tools and HD story cards.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return <PricingClient />;
}
