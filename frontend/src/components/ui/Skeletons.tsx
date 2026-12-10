export function EventGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl bg-white border border-stone-200 overflow-hidden"
        >
          <div className="h-36 w-full bg-stone-100 border-b border-stone-200" />
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-5 w-16 rounded-md bg-stone-200" />
              <div className="h-4 w-24 rounded bg-stone-100" />
            </div>
            <div className="h-5 w-3/4 rounded bg-stone-200" />
            <div className="space-y-2 pt-1">
              <div className="h-4 w-2/3 rounded bg-stone-100" />
              <div className="h-4 w-1/2 rounded bg-stone-100" />
              <div className="h-4 w-1/3 rounded bg-stone-100" />
            </div>
            <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
              <div className="h-6 w-16 rounded bg-stone-200" />
              <div className="h-9 w-28 rounded-lg bg-stone-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BookingsSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl bg-white border border-stone-200 p-5 flex items-center justify-between gap-4"
        >
          <div className="space-y-2.5 flex-1">
            <div className="flex gap-2">
              <div className="h-5 w-16 rounded bg-stone-200" />
              <div className="h-5 w-20 rounded bg-stone-100" />
            </div>
            <div className="h-5 w-56 rounded bg-stone-200" />
            <div className="h-4 w-72 rounded bg-stone-100" />
          </div>
          <div className="h-8 w-20 rounded bg-stone-200" />
        </div>
      ))}
    </div>
  );
}
