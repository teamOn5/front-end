"use client";

import { useState } from "react";

import { useMemberOnly } from "@/components/shared/feedback/useMemberOnly";
import { Icon } from "@/components/shared/ui/Icon";
import { useSubscribeButton } from "@/components/user/shop/common/useSubscribeButton";
import { cn } from "@/lib/cn";

/** 상품 찜 ♡ (회원만). (임시) 지금은 화면에서만 바뀐다. 찜 API 가 나오면 연결한다. */
export function ProductLikeButton({ productName }: { productName: string }) {
  const [liked, setLiked] = useState(false);
  const { guard, dialog } = useMemberOnly("상품 찜");

  return (
    <>
      <button
        type="button"
        onClick={() => void guard(() => setLiked((value) => !value))}
        aria-pressed={liked}
        aria-label={`${productName} 찜하기`}
        className={cn(
          "relative z-10 grid size-8 place-items-center rounded-full bg-white/90 shadow-sm transition-colors hover:text-danger",
          liked ? "text-danger" : "text-neutral-500"
        )}
      >
        <Icon name="heart" size={15} fill={liked ? "currentColor" : "none"} />
      </button>
      {dialog}
    </>
  );
}

/** 쇼핑몰 [+ 스토어 구독] / [✓ 구독 중] (회원만, shop-service 구독 API) */
export function ShopSubscribeButton({
  shopUuid,
  shopName,
  initialSubscribed,
}: {
  shopUuid: string;
  shopName: string;
  initialSubscribed: boolean;
}) {
  const { subscribed, pending, toggle, dialogs } = useSubscribeButton(
    shopUuid,
    shopName,
    initialSubscribed
  );

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={subscribed}
        className={cn(
          "inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-xl text-[13px] font-bold transition-colors disabled:opacity-60",
          subscribed
            ? "bg-secondary text-white hover:bg-secondary-700"
            : "bg-tertiary/70 text-primary hover:bg-tertiary"
        )}
      >
        <Icon name={subscribed ? "check" : "plus"} size={14} />
        {subscribed ? "구독 중" : "스토어 구독"}
        <span className="sr-only">: {shopName}</span>
      </button>
      {dialogs}
    </>
  );
}
