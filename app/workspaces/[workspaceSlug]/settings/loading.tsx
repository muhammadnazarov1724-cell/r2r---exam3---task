export default function Loading() {
  return (
    <div role="status" aria-label="Loading workspace" className="mx-auto w-full max-w-[880px] animate-pulse space-y-8 p-10">
      <div className="h-14 w-52 rounded-lg bg-white/5" />
      <div className="h-20 rounded-lg bg-white/5" />
      <div className="h-10 w-36 rounded-lg bg-white/5" />
    </div>
  );
}
