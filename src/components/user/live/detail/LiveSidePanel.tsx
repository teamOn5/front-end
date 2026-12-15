"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";
import { isOnAir } from "@/lib/live/liveRules";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import { LiveIcon, type LiveIconName } from "../LiveIcon";
import { useNow } from "../useNow";
import { LiveChatTab } from "./LiveChatTab";
import { claimableCoupons, LiveCouponTab } from "./LiveCouponTab";
import { LiveProductTab } from "./LiveProductTab";
import { useLiveChatFeed } from "./useLiveChatFeed";

type Tab = "product" | "coupon" | "chat";

/**
 * 오른쪽 탭 영역: 상품 / 쿠폰 / 채팅. 라이브에 쿠폰이 없으면 쿠폰 탭은 빼고 둘만 보인다.
 * 탭 옆 초록 점은 "다른 탭을 보는 동안 새로 생긴 것"이 있을 때만 뜬다.
 * - 쿠폰: 받을 수 있는 쿠폰이 남아 있으면 (다 받으면 사라진다, 새로 공개되면 다시 뜬다)
 * - 채팅: 마지막으로 채팅 탭을 본 뒤 새 메시지가 오면 (채팅 탭에 들어가면 사라진다)
 */
export function LiveSidePanel({ detail }: { detail: LiveDetailBody }) {
  const [selected, setTab] = useState<Tab>("product");
  const hasCoupons = detail.coupons.length > 0;
  // 쿠폰 탭을 보던 중에 쿠폰이 없어지면 상품 탭으로
  const tab = selected === "coupon" && !hasCoupons ? "product" : selected;
  const now = useNow();
  const [claimed, setClaimed] = useState<string[]>([]);
  const feed = useLiveChatFeed(detail.liveId, isOnAir(detail.status));
  // 채팅 탭에서 마지막으로 본 메시지 수 (처음 불러온 내역은 이미 본 것으로 친다)
  const [seenChat, setSeenChat] = useState<number | null>(null);
  if (feed.loaded && (seenChat === null || (tab === "chat" && seenChat !== feed.messages.length))) {
    setSeenChat(feed.messages.length);
  }

  const ended = detail.status === "TERMINATED";
  const productCount = new Set(detail.products.map((product) => product.productId)).size;
  const couponDot = tab !== "coupon" && claimableCoupons(detail.coupons, claimed, now).length > 0;
  const chatDot = tab !== "chat" && seenChat !== null && feed.messages.length > seenChat;

  const tabs: { id: Tab; label: string; icon: LiveIconName; count?: number; dot?: boolean }[] = [
    { id: "product", label: "상품", icon: "bag", count: productCount },
    {
      id: "coupon",
      label: "쿠폰",
      icon: "ticket",
      count: detail.coupons.length,
      dot: couponDot,
    },
    { id: "chat", label: ended ? "채팅 기록" : "채팅", icon: "chat", dot: chatDot },
  ];
  const shownTabs = tabs.filter((item) => item.id !== "coupon" || hasCoupons);

  return (
    <section
      aria-label="라이브 상품, 쿠폰, 채팅"
      className="flex h-[min(78dvh,680px)] min-h-[460px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_32px_-20px_rgba(19,56,38,0.35)] lg:h-auto lg:min-h-[380px] lg:flex-1"
    >
      <div className="shrink-0 p-3 sm:p-4">
        <div
          role="tablist"
          aria-label="라이브 탭"
          className={cn(
            "grid gap-1 rounded-2xl bg-surface p-1.5",
            hasCoupons ? "grid-cols-3" : "grid-cols-2"
          )}
        >
          {shownTabs.map((item) => {
            const active = item.id === tab;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`live-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`live-panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative flex h-11 items-center justify-center gap-1.5 rounded-xl px-1 text-sm font-medium transition-colors",
                  active ? "bg-primary text-white shadow-sm" : "text-neutral-700 hover:bg-white/70"
                )}
              >
                <LiveIcon name={item.icon} size={16} className="shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.count !== undefined ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 font-mono text-[11px]",
                      active ? "bg-accent-soft text-primary" : "bg-white text-neutral-500"
                    )}
                  >
                    {item.count}
                  </span>
                ) : null}
                {item.dot ? (
                  <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      <div
        role="tabpanel"
        id={`live-panel-${tab}`}
        aria-labelledby={`live-tab-${tab}`}
        className="flex min-h-0 flex-1 flex-col border-t border-line-soft"
      >
        {tab === "product" ? <LiveProductTab detail={detail} /> : null}
        {tab === "coupon" ? (
          <LiveCouponTab
            detail={detail}
            now={now}
            claimed={claimed}
            onClaimed={(couponIds) => setClaimed((list) => [...new Set([...list, ...couponIds])])}
          />
        ) : null}
        {tab === "chat" ? <LiveChatTab detail={detail} feed={feed} /> : null}
      </div>
    </section>
  );
}
