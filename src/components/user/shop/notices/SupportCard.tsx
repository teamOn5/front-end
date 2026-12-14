import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import type { StorefrontInfo, StorefrontShop } from "@/service/shop/storefront/storefrontPort";

/**
 * 공지사항 오른쪽: CUSTOMER SUPPORT 1:1 고객문의
 * 운영 시간·전화·이메일은 판매자가 스튜디오에서 수정한 값이다.
 * (문의 작성 화면은 사용자 문의 담당 화면이 생기면 연결한다)
 */
export function SupportCard({ shop, info }: { shop: StorefrontShop; info: StorefrontInfo }) {
  const rows = [
    { label: "운영 시간", value: info.customerServiceHours || "-" },
    { label: "전화", value: shop.customerServicePhone ?? "-", mono: true },
    { label: "이메일", value: shop.customerServiceEmail ?? "-" },
  ];
  return (
    <aside
      aria-labelledby="shop-support-title"
      className="rounded-2xl border border-line-soft bg-white p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]"
    >
      <p className="flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.12em] text-secondary">
        <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
        CUSTOMER SUPPORT
      </p>
      <h2 id="shop-support-title" className="mt-1 text-lg font-bold tracking-tight text-neutral">
        1:1 고객문의
      </h2>
      <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-500">
        상품 사이즈, 배송 일정, 교환·반품 등 궁금한 점을 남겨 주시면 스토어 담당자가 순서대로 답변해
        드려요.
      </p>
      <dl className="mt-4 divide-y divide-line-soft border-y border-line-soft text-[11px]">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-3 py-2">
            <dt className="shrink-0 text-neutral-500">{row.label}</dt>
            <dd
              className={`min-w-0 text-right font-semibold break-all text-neutral ${row.mono ? "font-mono" : ""}`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex flex-col gap-2">
        <span className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-bold text-white">
          <DashboardIcon name="edit" size={14} />
          1:1 고객문의 남기기
        </span>
        <span className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-surface text-xs font-semibold text-neutral">
          <DashboardIcon name="info" size={14} />
          자주 묻는 질문(FAQ)
        </span>
      </div>
      <p className="mt-3 text-center text-[10px] text-neutral-400">
        주말·공휴일 문의는 다음 영업일에 답변돼요.
      </p>
    </aside>
  );
}
