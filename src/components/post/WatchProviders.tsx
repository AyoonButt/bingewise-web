"use client";

import Image from "next/image";
import { analytics } from "@/lib/analytics";

interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

interface RegionProviders {
  link?: string;
  flatrate?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
}

interface WatchProvidersProps {
  regionProviders?: RegionProviders;
}

function JustWatchLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 132 24"
      className={className}
      role="img"
      aria-label="JustWatch"
    >
      <circle cx="11" cy="12" r="6" fill="#EE0000" />
      <text
        x="24"
        y="17"
        fontSize="17"
        fontWeight={700}
        fontFamily="Arial, Helvetica, sans-serif"
        fill="currentColor"
      >
        justwatch
      </text>
    </svg>
  );
}

function ProviderRow({
  label,
  providers,
  tmdbLink,
}: {
  label: string;
  providers: Provider[];
  tmdbLink?: string;
}) {
  return (
    <div className="flex items-start gap-1.5 py-0.5">
      <span className="text-[11px] font-semibold text-muted-foreground shrink-0 min-w-[38px] pt-[3px]">
        {label}:
      </span>
      <div className="flex flex-wrap gap-1 min-w-0">
        {providers.map((p) => (
          <a
            key={p.provider_id}
            href={tmdbLink || "#"}
            target="_blank"
            rel="noopener noreferrer"
            title={p.provider_name}
            aria-label={p.provider_name}
            onClick={() =>
              analytics.logWatchProviderClick(p.provider_name, p.provider_id)
            }
            className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-1 py-0.5 hover:border-primary/50 transition-colors max-w-full"
          >
            <Image
              src={`https://image.tmdb.org/t/p/original${p.logo_path}`}
              alt=""
              width={18}
              height={18}
              className="h-[18px] w-[18px] rounded shrink-0 object-cover"
            />
            <span className="text-[10px] leading-none text-foreground/90 max-w-[84px] truncate">
              {p.provider_name}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function WatchProviders({ regionProviders }: WatchProvidersProps) {
  if (!regionProviders) return null;

  const hasAny =
    (regionProviders.flatrate && regionProviders.flatrate.length > 0) ||
    (regionProviders.rent && regionProviders.rent.length > 0) ||
    (regionProviders.buy && regionProviders.buy.length > 0);

  if (!hasAny) return null;

  return (
    <div className="rounded-xl border border-border bg-card p-3 sm:p-4 space-y-0.5">
      {regionProviders.flatrate && regionProviders.flatrate.length > 0 && (
        <ProviderRow
          label="Stream"
          providers={regionProviders.flatrate}
          tmdbLink={regionProviders.link}
        />
      )}
      {regionProviders.rent && regionProviders.rent.length > 0 && (
        <ProviderRow
          label="Rent"
          providers={regionProviders.rent}
          tmdbLink={regionProviders.link}
        />
      )}
      {regionProviders.buy && regionProviders.buy.length > 0 && (
        <ProviderRow
          label="Buy"
          providers={regionProviders.buy}
          tmdbLink={regionProviders.link}
        />
      )}
      <div className="flex items-center gap-2 pt-1">
        <a
          href={regionProviders.link || "#"}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => analytics.logWatchProviderClick("JustWatch")}
          className="text-muted-foreground/70 hover:text-muted-foreground transition-colors shrink-0"
          aria-label="JustWatch"
        >
          <JustWatchLogo className="h-4 w-auto" />
        </a>
        <span className="text-xs text-muted-foreground/60">
          Data provided by JustWatch
        </span>
      </div>
    </div>
  );
}
