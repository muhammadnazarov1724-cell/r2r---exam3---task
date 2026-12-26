export default function IssuesLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 items-center justify-between border-b border-white/10 px-5">
        <div className="h-4 w-40 animate-pulse rounded bg-white/10" />

        <div className="h-8 w-32 animate-pulse rounded-md bg-white/10" />
      </div>

      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index}>
          <div className="flex h-12 items-center gap-3 border-b border-white/10 bg-[#191a1a] px-5">
            <div className="size-4 animate-pulse rounded-full bg-white/10" />

            <div className="h-4 w-28 animate-pulse rounded bg-white/10" />
          </div>

          <div className="flex h-12 items-center justify-between border-b border-white/10 px-5">
            <div className="h-4 w-56 animate-pulse rounded bg-white/5" />

            <div className="flex gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-6 w-20 animate-pulse rounded-md bg-white/5"
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}