import { cn } from "../../utils/cn";

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("lm-skeleton h-4 w-full", className)} aria-hidden />
);

/** Matches `ProductCard` proportions so grids don't shift when data lands. */
export const ProductCardSkeleton = () => (
  <div className="flex flex-col gap-3">
    <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-5 w-4/5" />
    <Skeleton className="h-5 w-1/4" />
  </div>
);

export const ProductGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <div
    className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8"
    aria-busy="true"
    aria-live="polite"
  >
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

export const ListSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="space-y-3" aria-busy="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
        <Skeleton className="h-16 w-12 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </div>
    ))}
  </div>
);

export default Skeleton;
