export function PackageCardSkeleton() {
  return (
    <div className="card-surface overflow-hidden">
      <div className="aspect-[4/3] w-full animate-pulse bg-ivory-200" />
      <div className="space-y-3 p-6">
        <div className="flex justify-between">
          <div className="h-4 w-24 animate-pulse rounded bg-ivory-200" />
          <div className="h-4 w-20 animate-pulse rounded bg-ivory-200" />
        </div>
        <div className="h-6 w-3/4 animate-pulse rounded bg-ivory-200" />
        <div className="h-4 w-full animate-pulse rounded bg-ivory-200" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-ivory-200" />
        <div className="flex items-center justify-between pt-3">
          <div className="h-6 w-24 animate-pulse rounded bg-ivory-200" />
          <div className="h-9 w-28 animate-pulse rounded-full bg-ivory-200" />
        </div>
      </div>
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, cols = 5 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr key={rowIdx} className="border-b border-ivory-200">
          {Array.from({ length: cols }).map((__, colIdx) => (
            <td key={colIdx} className="px-4 py-3.5">
              <div className="h-4 w-full max-w-[140px] animate-pulse rounded bg-ivory-200" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function GalleryGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="overflow-hidden rounded-2xl border border-ivory-300 bg-white">
          <div className="aspect-[4/3] w-full animate-pulse bg-ivory-200" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-1/2 animate-pulse rounded bg-ivory-200" />
            <div className="h-3 w-3/4 animate-pulse rounded bg-ivory-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
