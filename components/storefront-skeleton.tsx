export function StorefrontSkeleton() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4" aria-busy="true" aria-label="Memuat katalog">
      <div className="h-11 animate-pulse rounded-full bg-card" />
      <div className="h-11 animate-pulse rounded-full bg-card" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse rounded-lg bg-card" />
        ))}
      </div>
    </div>
  )
}
