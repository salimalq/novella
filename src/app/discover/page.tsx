import { Suspense } from "react";
import DiscoverContent from "./DiscoverContent";
import { GridSkeleton } from "@/components/ui/States";

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <GridSkeleton />
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
