import { Suspense } from "react";
import DiscoverContent from "./DiscoverContent";
import { GridSkeleton } from "@/components/ui/States";

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="shell py-10 sm:py-12">
          <GridSkeleton />
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
