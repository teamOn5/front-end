/** 아직 만들지 않은 판매자 화면 자리. 공통 틀(헤더·사이드바·푸터) 확인용 */
export function StudioPlaceholder({ title }: { title: string }) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <h1 className="font-display text-xl font-bold text-primary sm:text-2xl">{title}</h1>
      <div className="mt-4 flex min-h-[50vh] items-center justify-center rounded-2xl border border-dashed border-line bg-white/60 px-4 text-center text-sm text-neutral-500">
        화면 작업 예정
      </div>
    </section>
  );
}
