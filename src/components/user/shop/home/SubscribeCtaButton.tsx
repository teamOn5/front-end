"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "@/components/shared/ui/Icon";
import { shopLoginHref } from "@/lib/shop/shopRoutes";

import { SHOP_SUBSCRIBED_EVENT } from "../common/SubscribeThanksDialog";
import { useShopSubscription } from "../common/useShopSubscription";

const buttonClass =
  "inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-6 text-xs font-bold text-white shadow-sm transition-colors hover:bg-primary-800 disabled:opacity-60";

/** 혜택 띠의 [+ 스토어 구독하기]. 비회원은 로그인 화면으로 간다 (구독 불가) */
export function SubscribeCtaButton({
  shopUuid,
  loggedIn,
}: {
  shopUuid: string;
  loggedIn: boolean;
}) {
  const pathname = usePathname();
  const { pending, error, toggle } = useShopSubscription(shopUuid);

  if (!loggedIn) {
    return (
      <Link href={shopLoginHref(pathname)} className={buttonClass}>
        <Icon name="plus" size={14} />
        로그인하고 구독하기
      </Link>
    );
  }

  return (
    <div className="flex flex-col items-stretch gap-1 sm:items-end">
      <button
        type="button"
        onClick={() => toggle(true, () => window.dispatchEvent(new Event(SHOP_SUBSCRIBED_EVENT)))}
        disabled={pending}
        className={buttonClass}
      >
        <Icon name="plus" size={14} />
        {pending ? "구독 처리 중…" : "스토어 구독하기"}
      </button>
      {error && (
        <p role="alert" className="text-[11px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
