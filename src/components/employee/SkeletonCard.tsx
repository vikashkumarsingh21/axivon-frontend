export function SkeletonCard({ className = "", rows = 3 }: { className?: string; rows?: number }) {
  return (
    <div className={`animate-pulse rounded-xl bg-[#111215] border border-white/[0.07] p-5 space-y-3.5 shadow-xs ${className}`}>
      <div className="h-3.5 bg-[#18191D] rounded-md w-1/3" />
      <div className="h-6 bg-[#22242A] rounded-lg w-2/3" />
      {Array.from({ length: Math.max(0, rows - 2) }).map((_, i) => (
        <div
          key={i}
          className="h-3 bg-[#18191D] rounded-md"
          style={{ width: `${Math.max(40, 90 - i * 15)}%` }}
        />
      ))}
    </div>
  );
}
