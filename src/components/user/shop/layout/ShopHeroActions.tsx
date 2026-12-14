"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Icon } from "@/components/shared/ui/Icon";
import { Modal } from "@/components/shared/ui/Modal";
import { cn } from "@/lib/cn";
import { shopLoginHref } from "@/lib/shop/shopRoutes";

import { SHOP_SUBSCRIBED_EVENT, SubscribeThanksDialog } from "../common/SubscribeThanksDialog";
import { useShopSubscription } from "../common/useShopSubscription";

type ShopHeroActionsProps = {
  shopUuid: string;
  shopName: string;
  /** 비회원이면 false → 구독 버튼이 로그인 링크가 된다 */
  loggedIn: boolean;
  subscribed: boolean;
};

const darkButton =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-primary-800 disabled:opacity-60 sm:px-5";
const lightButton =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-page px-4 text-xs font-semibold text-neutral transition-colors hover:bg-tertiary disabled:opacity-60";

/**
 * 상단 카드 오른쪽 버튼
 * - 구독 중:   [🔔 스토어 알림받기] [✓ 구독중]   (구독중을 누르면 취소 확인)
 * - 구독 전:   [공유] [+ 구독]
 * - 비회원:    [공유] [+ 구독] → 로그인 화면으로 (구독 불가)
 */
export function ShopHeroActions({
  shopUuid,
  shopName,
  loggedIn,
  subscribed,
}: ShopHeroActionsProps) {
  const pathname = usePathname();
  const { pending, error, toggle } = useShopSubscription(shopUuid);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // (임시) 스토어 알림받기 API 가 없어 화면에서만 바뀐다
  const [alarmOn, setAlarmOn] = useState(true);
  const [copied, setCopied] = useState(false);

  const [thanksOpen, setThanksOpen] = useState(false);

  useEffect(() => {
    const open = () => setThanksOpen(true);
    window.addEventListener(SHOP_SUBSCRIBED_EVENT, open);
    return () => window.removeEventListener(SHOP_SUBSCRIBED_EVENT, open);
  }, []);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: shopName, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // 공유 창을 닫은 경우 등은 조용히 넘어간다
    }
  }

  return (
    <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
      <div className="flex items-center gap-2">
        {subscribed ? (
          <>
            <button
              type="button"
              onClick={() => setAlarmOn((value) => !value)}
              aria-pressed={alarmOn}
              className={cn(lightButton, "flex-1 sm:flex-none")}
            >
              <Icon name="bell" size={14} />
              {alarmOn ? "스토어 알림받기" : "알림 꺼짐"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={pending}
              className={cn(darkButton, "flex-1 sm:flex-none")}
            >
              <Icon name="check" size={14} />
              구독중
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={share}
              aria-label="스토어 공유하기"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-line bg-page text-neutral transition-colors hover:bg-tertiary"
            >
              <ShareIcon />
            </button>
            {loggedIn ? (
              <button
                type="button"
                onClick={() => toggle(true, () => setThanksOpen(true))}
                disabled={pending}
                className={cn(darkButton, "flex-1 sm:flex-none")}
              >
                <Icon name="plus" size={14} />
                {pending ? "구독 중…" : "구독"}
              </button>
            ) : (
              <Link
                href={shopLoginHref(pathname)}
                className={cn(darkButton, "flex-1 sm:flex-none")}
              >
                <Icon name="plus" size={14} />
                구독
              </Link>
            )}
          </>
        )}
      </div>
      <p aria-live="polite" className="min-h-4 text-[11px] text-neutral-500 sm:text-right">
        {error ??
          (copied ? "스토어 링크를 복사했어요." : !loggedIn ? "로그인 후 구독할 수 있어요." : "")}
      </p>

      <SubscribeThanksDialog
        open={thanksOpen}
        shopName={shopName}
        onClose={() => setThanksOpen(false)}
      />

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="구독을 취소할까요?">
        <p className="text-sm leading-relaxed text-neutral-700">
          {shopName} 구독을 취소하면 라이브 시작 알림과 구독자 전용 혜택을 더 이상 받을 수 없어요.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setConfirmOpen(false)} className={lightButton}>
            계속 구독하기
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => toggle(false, () => setConfirmOpen(false))}
            className={darkButton}
          >
            구독 취소
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}
