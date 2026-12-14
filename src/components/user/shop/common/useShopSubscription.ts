"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { toggleShopSubscriptionAction } from "@/actions/shop/storefrontActions";

/**
 * 구독 / 구독 취소 버튼 공통 동작.
 * 성공하면 화면 전체(상단 카드·안내 띠·쿠폰)를 서버에서 다시 그린다.
 * 비회원은 이 훅을 쓰는 버튼이 아예 렌더링되지 않는다 (로그인 링크로 대신한다).
 */
export function useShopSubscription(shopUuid: string) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(subscribe: boolean, onDone?: () => void) {
    setError(null);
    startTransition(async () => {
      const result = await toggleShopSubscriptionAction(shopUuid, subscribe);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      onDone?.();
      router.refresh();
    });
  }

  return { pending, error, toggle };
}
