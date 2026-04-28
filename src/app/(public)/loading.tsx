export default function HomeLoading() {
  return (
    <div className="flex min-h-[calc(100vh-7.5rem)] flex-col gap-0 bg-canvas md:flex-row">
      <div className="hidden w-52 shrink-0 md:block">
        <div className="sticky top-20 space-y-2 px-3 pt-4">
          <div className="mb-3 h-3 w-20 animate-pulse rounded bg-border" />
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-9 animate-pulse rounded-lg bg-border"
            />
          ))}
        </div>
      </div>
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        <div className="mb-8 max-w-3xl border-b border-border pb-6">
          <div className="h-9 w-48 animate-pulse rounded bg-border" />
          <div className="mt-3 h-4 max-w-xl animate-pulse rounded bg-border" />
        </div>
        <ul className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i}>
              <div className="overflow-hidden rounded-2xl border border-border bg-canvas-elevated">
                <div className="h-10 animate-pulse bg-brand-subtle" />
                <div className="aspect-video animate-pulse bg-border" />
                <div className="h-14 animate-pulse bg-brand-subtle" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
