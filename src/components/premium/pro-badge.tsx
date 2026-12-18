import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/** Small identity pill shown next to Pro users' names. */
export function ProBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary",
        className
      )}
    >
      <Sparkles className="h-3 w-3" />
      PRO
    </span>
  );
}
