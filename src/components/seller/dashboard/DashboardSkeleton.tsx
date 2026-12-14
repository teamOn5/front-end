/** 대시보드 불러오는 동안 보이는 회색 틀 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-5" aria-busy="true" aria-label="대시보드 불러오는 중">
      <div className="h-28 animate-pulse rounded-2xl bg-white/70" />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="h-40 animate-pulse rounded-2xl bg-white/70" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="h-72 animate-pulse rounded-2xl bg-white/70" />
        <div className="h-72 animate-pulse rounded-2xl bg-white/70" />
      </div>
    </div>
  );
}
