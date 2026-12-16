import { HistorySearchForm } from "@/components/shared/search/HistorySearchForm";

/** 판매자 헤더 검색 (주문번호·상품명·고객). X 로 지우기 · 최근 검색어(저장 켠 사람만) */
export function SellerSearchBar({ action }: { action: string }) {
  return (
    <HistorySearchForm
      action={action}
      scope="seller"
      placeholder="주문번호, 상품명, 고객 검색..."
      ariaLabel="주문번호, 상품명, 고객 검색"
      className="w-full md:max-w-[420px]"
      inputClassName="h-10 rounded-xl border border-line-soft bg-white pl-11 text-sm text-neutral outline-none placeholder:text-neutral-400 focus:border-secondary md:h-11"
    />
  );
}
