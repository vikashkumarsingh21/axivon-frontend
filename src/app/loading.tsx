export default function GlobalLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading page content"
      className="mx-auto flex-1 w-full max-w-6xl px-4 py-16 min-h-[60vh]"
    >
      <span className="sr-only">Loading page content</span>
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-0.5 bg-[#a16945]" />
      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
        <div className="h-4 w-32 rounded bg-[#1b1916]" />
        <div className="h-10 w-3/4 max-w-xl rounded-lg bg-[#181614]" />
        <div className="h-5 w-2/3 max-w-lg rounded bg-[#161513]" />
        <div className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-3">
          <div className="h-36 rounded-xl border border-white/[0.06] bg-[#141414]" />
          <div className="h-36 rounded-xl border border-white/[0.06] bg-[#141414]" />
          <div className="h-36 rounded-xl border border-white/[0.06] bg-[#141414]" />
        </div>
      </div>
    </div>
  );
}
