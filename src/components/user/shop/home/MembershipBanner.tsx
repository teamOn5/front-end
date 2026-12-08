import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";

import { SubscribeCtaButton } from "./SubscribeCtaButton";

type MembershipBannerProps = {
  shopUuid: string;
  shopName: string;
  loggedIn: boolean;
  subscribed: boolean;
  /** 로그인 사용자 이름 (구독 중 띠에 쓴다) */
  viewerName: string | null;
};

/**
 * 홈 맨 위 안내
 * - 구독 중: ● 이은호 님은 현재 MONO ARCHIVE 공식 스토어를 구독 중입니다… [SUBSCRIBER]
 * - 구독 전·비회원: MEMBERSHIP BENEFIT 카드 + [+ 스토어 구독하기]
 */
export function MembershipBanner({
  shopUuid,
  shopName,
  loggedIn,
  subscribed,
  viewerName,
}: MembershipBannerProps) {
  if (subscribed) {
    return (
      <div className="flex flex-col gap-2 rounded-xl border border-secondary-300 bg-tertiary/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-neutral-700 sm:items-center">
          <span
            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent sm:mt-0"
            aria-hidden="true"
          />
          <span>
            {viewerName ? `${viewerName} 님은` : "회원님은"} 현재{" "}
            <strong className="font-bold text-neutral">{shopName}</strong> 공식 스토어를 구독
            중입니다. 라이브 시작 및 구독자 전용 혜택이 실시간 발송됩니다.
          </span>
        </p>
        <span className="inline-flex shrink-0 items-center self-start rounded bg-primary px-2 py-0.5 font-display text-[9px] font-bold tracking-[0.1em] text-white sm:self-auto">
          SUBSCRIBER
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line-soft bg-surface px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-secondary">
          <DashboardIcon name="ticket" size={18} />
        </span>
        <div className="min-w-0">
          <p className="font-display text-[10px] font-bold tracking-[0.12em] text-secondary">
            MEMBERSHIP BENEFIT{" "}
            <span className="font-sans font-medium text-neutral-500">· 스토어 첫 방문 혜택</span>
          </p>
          <p className="mt-1 text-base font-semibold tracking-tight text-neutral sm:text-lg">
            지금 <strong className="font-bold">{shopName}</strong>를 구독하고 첫 구매 ₩5,000
            바우처를 받으세요
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            구독 즉시 라이브 단독 선공개 상품 알림과 시크릿 회원 전용 혜택이 제공됩니다.
          </p>
        </div>
      </div>
      <SubscribeCtaButton shopUuid={shopUuid} loggedIn={loggedIn} />
    </div>
  );
}
