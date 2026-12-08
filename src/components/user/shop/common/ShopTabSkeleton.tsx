/** 탭 화면을 읽는 동안 */
export function ShopTabSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6" aria-hidden="true">
      <div className="h-20 rounded-2xl bg-surface" />
      <div className="h-72 rounded-2xl bg-surface" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="aspect-[4/5] rounded-2xl bg-surface" />
        ))}
      </div>
    </div>
  );
}
