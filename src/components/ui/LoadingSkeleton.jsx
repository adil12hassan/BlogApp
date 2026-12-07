export function CardSkeletons({ count = 3 }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Loading content</span>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="card overflow-hidden">
          <div className="skeleton aspect-[16/10]" />
          <div className="space-y-4 p-6">
            <div className="skeleton h-3 w-1/3 rounded" />
            <div className="skeleton h-6 w-5/6 rounded" />
            <div className="skeleton h-4 rounded" />
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-4 w-1/3 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="container-page space-y-7 py-12"
    >
      <span className="sr-only">Loading page</span>
      <div aria-hidden="true" className="space-y-5">
        <div className="skeleton h-10 w-2/3 rounded-xl" />
        <div className="skeleton h-5 w-1/2 rounded" />
        <div className="skeleton aspect-[16/7] rounded-2xl" />
        <div className="skeleton h-4 rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
      </div>
    </div>
  );
}
