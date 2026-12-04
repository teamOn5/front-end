import Form from "next/form";

import { Icon } from "@/components/shared/atoms/Icon";

/** 판매자 헤더 검색 (주문번호·상품명·고객) */
export function SellerSearchBar({ action }: { action: string }) {
  return (
    <Form action={action} role="search" className="relative w-full md:max-w-[420px]">
      <Icon
        name="search"
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-500"
      />
      <input
        type="search"
        name="q"
        placeholder="주문번호, 상품명, 고객 검색..."
        aria-label="주문번호, 상품명, 고객 검색"
        className="h-10 w-full rounded-xl border border-line-soft bg-white pr-5 pl-11 text-sm text-neutral outline-none placeholder:text-neutral-400 focus:border-secondary md:h-11"
      />
    </Form>
  );
}
