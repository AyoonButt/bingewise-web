"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";

/**
 * Top chrome for the full-page poster detail route. Split out of
 * /post/[id]/page.tsx so the page itself can be a server component that
 * server-renders the TMDB detail (see lib/post-server).
 */
export function PostDetailChrome() {
  const router = useRouter();
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => router.back()}
        className="p-2 rounded-lg hover:bg-accent transition-colors"
        aria-label="Go back"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <button
        onClick={() => router.push("/feed")}
        className="p-2 rounded-lg hover:bg-accent transition-colors ml-auto"
        aria-label="Close"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}
