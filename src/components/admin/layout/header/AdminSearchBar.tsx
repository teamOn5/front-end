import Form from "next/form";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { adminLinks } from "@/config/admin/navigation";

/**
 * 관리자 통합 검색. 통합 검색 API 가 없어 지금은 회원 관리 화면의 검색으로 보낸다
 * (회원명·아이디·스토어명으로 찾는다).
 */
export function AdminSearchBar() {
  return (
    <Form action={adminLinks.search} role="search" className="relative w-full md:max-w-[440px]">
      <AdminIcon
        name="search"
        size={17}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-500"
      />
      <input
        type="search"
        name="q"
        placeholder="회원명, 스토어명, 방송ID, 주문번호 통합 검색..."
        aria-label="회원명, 스토어명, 방송ID, 주문번호 통합 검색"
        className="h-10 w-full rounded-full border border-line-soft bg-page pr-5 pl-11 text-sm text-neutral outline-none placeholder:text-neutral-400 focus:border-secondary"
      />
    </Form>
  );
}
