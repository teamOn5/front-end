"use client";

import { useEffect, useState, useTransition } from "react";

import {
  getShopSubscribedAction,
  toggleShopSubscriptionAction,
} from "@/actions/shop/storefrontActions";
import { LoginRequiredDialog } from "@/components/shared/feedback/LoginRequiredDialog";
import { NoticeDialog } from "@/components/shared/feedback/NoticeDialog";

import { SubscribeThanksDialog } from "./SubscribeThanksDialog";

/**
 * 스토어 화면 밖(검색 결과 · 라이브 상세)의 구독 버튼 공통 동작과 안내 창
 * - 비회원: "로그인이 필요합니다" 창
 * - 구독: 감사 창 / 구독 취소: 한 번 더 확인
 * initial 을 모르면(undefined) 화면이 뜬 뒤에 내 구독 여부를 읽는다.
 */
export function useSubscribeButton(shopUuid: string, shopName: string, initial?: boolean) {
  const [subscribed, setSubscribed] = useState(initial ?? false);
  const [pending, startTransition] = useTransition();
  const [thanks, setThanks] = useState(false);
  const [loginPath, setLoginPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initial !== undefined) return;
    let cancelled = false;
    void getShopSubscribedAction(shopUuid).then((value) => {
      if (!cancelled) setSubscribed(value);
    });
    return () => {
      cancelled = true;
    };
  }, [shopUuid, initial]);

  const toggle = () => {
    const next = !subscribed;
    if (!next && !window.confirm(`'${shopName}' 구독을 취소할까요?`)) return;
    startTransition(async () => {
      const result = await toggleShopSubscriptionAction(shopUuid, next);
      if (!result.ok) {
        if (result.message.includes("로그인")) {
          setLoginPath(window.location.pathname + window.location.search);
        } else {
          setError(result.message);
        }
        return;
      }
      setSubscribed(result.data.isActive);
      if (next) setThanks(true);
    });
  };

  const dialogs = (
    <>
      <SubscribeThanksDialog open={thanks} shopName={shopName} onClose={() => setThanks(false)} />
      <LoginRequiredDialog
        open={loginPath !== null}
        onClose={() => setLoginPath(null)}
        feature="구독"
        callbackPath={loginPath ?? "/"}
      />
      <NoticeDialog
        open={error !== null}
        onClose={() => setError(null)}
        tone="error"
        title="처리하지 못했어요"
        message={error ?? ""}
      />
    </>
  );

  return { subscribed, pending, toggle, dialogs };
}
