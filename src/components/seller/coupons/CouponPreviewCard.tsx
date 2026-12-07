import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { parseAmount } from "@/lib/seller/productRules";

type CouponPreviewCardProps = {
  couponName: string;
  discountAmount: string;
  minimumOrderAmount: string;
  usableUntil: string;
};

/** datetime-local(2026-12-31T23:59) → 12.31 23:59 */
function shortDate(value: string) {
  if (!value) return "--.-- --:--";
  return `${value.slice(5, 7)}.${value.slice(8, 10)} ${value.slice(11, 16)}`;
}

/** 실제 고객 노출 프리뷰 (입력하는 대로 바뀐다) */
export function CouponPreviewCard({
  couponName,
  discountAmount,
  minimumOrderAmount,
  usableUntil,
}: CouponPreviewCardProps) {
  const amount = parseAmount(discountAmount);
  const minimum = parseAmount(minimumOrderAmount);
  return (
    <section aria-labelledby="coupon-preview-title" className={cn(studioCardClass, "p-5 sm:p-6")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="coupon-preview-title"
          className="flex items-center gap-2 text-sm font-semibold text-neutral"
        >
          <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
          실제 고객 노출 프리뷰
        </h2>
        <p className="text-[11px] text-neutral-400">쇼핑몰 및 라이브 상품 상세 화면</p>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-deep via-primary to-primary-800 px-5 py-6 text-white sm:px-6">
        {/* 쿠폰 양옆 홈 */}
        <span
          className="absolute top-1/2 -left-2.5 size-5 -translate-y-1/2 rounded-full bg-white"
          aria-hidden="true"
        />
        <span
          className="absolute top-1/2 -right-2.5 size-5 -translate-y-1/2 rounded-full bg-white"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-tertiary">
            <DashboardIcon name="sync" size={13} />
            LIVE PICK STORE COUPON
          </p>
          <span className="grid size-7 place-items-center rounded-md bg-white/10 text-danger">
            <DashboardIcon name="ticket" size={14} />
          </span>
        </div>
        <p className="mt-4 line-clamp-2 text-base font-semibold sm:text-lg">
          {couponName.trim() || "쿠폰명을 입력해 주세요"}
        </p>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold sm:text-4xl">
            ₩{Number.isFinite(amount) ? amount.toLocaleString("ko-KR") : "0"}
          </span>
          <span className="text-xs font-bold tracking-wide text-tertiary">DISCOUNT</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-white/25 pt-4 text-[11px] text-white/85">
          <DashboardIcon name="lock" size={13} />
          <span>
            {Number.isFinite(minimum) ? minimum.toLocaleString("ko-KR") : "0"}원 이상 구매 시 사용
            가능
          </span>
          <span className="h-3 w-px bg-white/25" aria-hidden="true" />
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-tertiary">스토어 전 상품</span>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
          <div>
            <dt className="text-white/60">다운로드:</dt>
            <dd className="mt-0.5">~ {shortDate(usableUntil)} 까지</dd>
          </div>
          <div>
            <dt className="text-white/60">사용 유효:</dt>
            <dd className="mt-0.5">~ {shortDate(usableUntil)} 까지</dd>
          </div>
        </dl>
      </div>

      <p className="mt-4 flex items-start gap-2 rounded-xl border border-line-soft bg-page px-4 py-3 text-xs text-neutral-700">
        <DashboardIcon name="checkCircle" size={15} className="mt-px shrink-0 text-secondary" />
        <span>
          <b className="text-neutral">다운로드 횟수/수량 제한 없음</b>{" "}
          <span className="text-neutral-500">유효기간 내 1인 1회 다운로드 적용</span>
        </span>
      </p>
    </section>
  );
}

/** LIVE PICK 쿠폰 운영 원칙 (안내 카드) */
export function CouponPolicyCard() {
  const rules = [
    {
      title: "정액제(₩) 전용",
      text: "복잡한 퍼센트(%) 계산으로 인한 고객 혼선을 방지하고, 명확한 체감 혜택을 제공하기 위해 오직 원 단위 할인만 승인됩니다.",
    },
    {
      title: "순수 기간 기반",
      text: "선착순 몇 장 등의 수량 소진 압박 없이, 설정하신 유효기간 동안 스토어 방문 고객이 자유롭게 발급받아 결제할 수 있습니다.",
    },
    {
      title: "자동 만료 시스템",
      text: "유효기간이 경과한 쿠폰은 별도 수동 조작 없이 시스템에서 자동으로 '종료' 상태로 전환되며 주문 시 적용되지 않습니다.",
    },
  ];
  return (
    <section aria-labelledby="coupon-policy-title" className={cn(studioCardClass, "p-5 sm:p-6")}>
      <h2
        id="coupon-policy-title"
        className="flex items-center gap-2 text-sm font-semibold text-neutral"
      >
        <span className="grid size-7 place-items-center rounded-full bg-surface text-neutral-700">
          <DashboardIcon name="sync" size={14} />
        </span>
        LIVE PICK 쿠폰 운영 원칙
      </h2>
      <ul className="mt-4 flex flex-col gap-3.5">
        {rules.map((rule) => (
          <li key={rule.title} className="flex gap-2.5 text-xs leading-relaxed text-neutral-700">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            <p>
              <b className="text-neutral">{rule.title}:</b> {rule.text}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
