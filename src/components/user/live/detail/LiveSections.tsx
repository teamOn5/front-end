"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { upcomingLivesAction } from "@/actions/live/liveActions";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { cn } from "@/lib/cn";
import {
  clock,
  compactCount,
  LIVE_CATEGORY_LABEL,
  type LiveStage,
  won,
} from "@/lib/live/liveRules";
import type { LiveDetail, UpcomingLive } from "@/service/live/detail/liveDetailPort";
import { isCanceled } from "@/service/live/detail/liveDetailPort";

import { LiveIcon } from "../LiveIcon";

const STAGE_PILL: Record<LiveStage, { label: string; className: string }> = {
  waiting: { label: "WAITING", className: "bg-surface text-neutral-700" },
  connecting: { label: "CONNECTING", className: "bg-primary text-white" },
  live: { label: "LIVE ON-AIR", className: "bg-primary text-white" },
  disconnected: { label: "RECONNECTING", className: "bg-danger/10 text-danger" },
  ended: { label: "송출 종료됨", className: "bg-surface text-neutral-700" },
  canceled: { label: "취소됨", className: "bg-surface text-neutral-700" },
};

/** 맨 위 줄: 상태 · 위치(라이브 › 카테고리 › 제목) · 공유 */
export function LiveTopBar({
  detail,
  stage,
  peakViewers,
}: {
  detail: LiveDetail;
  stage: LiveStage;
  peakViewers: number | null;
}) {
  const body = isCanceled(detail) ? null : detail;
  const pill = STAGE_PILL[stage];
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: body?.title ?? "LIVE PICK 라이브", url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      // 사용자가 공유 창을 닫은 경우
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide",
          pill.className
        )}
      >
        <span
          className={cn(
            "size-1.5 rounded-full",
            stage === "ended" || stage === "canceled" ? "bg-neutral-400" : "bg-accent"
          )}
        />
        {pill.label}
        {stage === "ended" && peakViewers ? (
          <span className="font-mono font-normal">· 총 {won(peakViewers)}명 시청</span>
        ) : null}
      </span>
      <nav aria-label="현재 위치" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500">
          <li className="shrink-0">
            <Link href="/lives" className="inline-flex items-center gap-1 hover:text-secondary">
              <LiveIcon name="clapper" size={14} />
              라이브 쇼룸
            </Link>
          </li>
          {body ? (
            <>
              <li aria-hidden="true">›</li>
              <li className="shrink-0 text-secondary">{LIVE_CATEGORY_LABEL[body.category]}</li>
              <li aria-hidden="true">›</li>
              <li className="truncate font-medium text-neutral" aria-current="page">
                {body.title}
              </li>
            </>
          ) : null}
        </ol>
      </nav>
      <button
        type="button"
        onClick={share}
        aria-label="공유하기"
        className="relative grid size-9 place-items-center rounded-full bg-white text-neutral-700 shadow-sm hover:bg-tertiary"
      >
        <LiveIcon name="share" size={16} />
        {copied ? (
          <span
            role="status"
            className="absolute top-full right-0 mt-1 rounded bg-neutral px-2 py-1 text-[11px] whitespace-nowrap text-white"
          >
            주소를 복사했어요
          </span>
        ) : null}
      </button>
    </div>
  );
}

/** 오른쪽 탭 아래 작은 카드 (상태마다 다르다) */
export function LiveSideNote({ stage }: { stage: LiveStage }) {
  if (stage === "disconnected") {
    return (
      <p className="flex shrink-0 items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-secondary">
          <LiveIcon name="signal" size={18} />
        </span>
        <span className="min-w-0 flex-1 text-xs text-neutral-700">
          스트림 패킷 전송 복구 중
          <span className="block text-neutral-500">
            연결 상태: <span className="font-mono text-danger">불안정</span> · 자동으로 다시
            연결하고 있어요
          </span>
        </span>
        <span className="size-2 shrink-0 animate-pulse rounded-full bg-danger" aria-hidden="true" />
      </p>
    );
  }
  if (stage === "ended") {
    // (임시) 라이브 Q&A 요약 API 가 없어 고정 안내만 둔다
    return (
      <section className="shrink-0 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="flex items-baseline gap-2 text-base font-semibold text-neutral">
          라이브 하이라이트 Q&amp;A
          <span className="font-mono text-[10px] tracking-wider text-secondary">SUMMARY</span>
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {[
            [
              "방송 중 받은 쿠폰은 언제까지 쓸 수 있나요?",
              "쿠폰마다 표시된 유효기간까지 주문서에서 쓸 수 있어요.",
            ],
            [
              "방송이 끝나도 라이브 가격으로 살 수 있나요?",
              "상품 상세의 가격이 지금 적용되는 가격이에요.",
            ],
          ].map(([question, answer]) => (
            <li key={question} className="rounded-xl bg-surface/70 px-3.5 py-3">
              <p className="text-xs font-semibold text-neutral">Q. {question}</p>
              <p className="mt-1 text-xs leading-5 text-neutral-500">A. {answer}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }
  return (
    <p className="flex shrink-0 items-center gap-3 rounded-2xl bg-white/80 px-4 py-3.5 shadow-sm">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-secondary">
        <LiveIcon name="shield" size={18} />
      </span>
      <span className="min-w-0 flex-1 text-xs text-neutral-700">
        <strong className="font-semibold">100% 정품 보증 &amp; 무료반품</strong>
        <span className="block text-neutral-500">라이브 구매 시 7일 이내 안심 환불</span>
      </span>
    </p>
  );
}

/** 이어서 진행되는 라이브 (LIVE-18 대기 라이브, 시작 임박순) — 끊김·취소 화면에서 보여 준다 */
export function LiveUpcomingSection({ initial }: { initial: UpcomingLive[] | null }) {
  const [lives, setLives] = useState<UpcomingLive[] | null>(initial);
  useEffect(() => {
    if (initial) return;
    let alive = true;
    void upcomingLivesAction().then((result) => {
      if (alive) setLives(result.ok ? result.data : []);
    });
    return () => {
      alive = false;
    };
  }, [initial]);

  if (lives && lives.length === 0) return null;
  return (
    <section aria-labelledby="live-upcoming" className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="live-upcoming" className="text-xl font-medium text-neutral sm:text-2xl">
            이어서 진행되는 라이브
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            놓칠 수 없는 단독 런칭 및 브랜드 프라이빗 쇼케이스
          </p>
        </div>
        <Link
          href="/lives"
          className="inline-flex items-center gap-1 text-xs font-medium text-secondary hover:underline"
        >
          전체 편성표 보기
          <LiveIcon name="arrowRight" size={13} />
        </Link>
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(lives ?? []).map((live) => (
          <li key={live.liveId}>
            <Link
              href={`/lives/${encodeURIComponent(live.liveId)}`}
              className="group block rounded-2xl bg-white p-3 shadow-sm hover:shadow-md"
            >
              <span className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-surface">
                <MediaImage
                  src={live.thumbnailUrl}
                  alt={live.title}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                {live.scheduledStartAt ? (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                    {dayLabel(live.scheduledStartAt)} {clock(live.scheduledStartAt)} 오픈
                  </span>
                ) : null}
              </span>
              <span className="mt-3 block text-[11px] font-medium text-secondary">
                {live.shopName}
              </span>
              <span className="mt-0.5 line-clamp-2 block min-h-[2lh] text-base font-semibold text-neutral">
                {live.title}
              </span>
              <span className="mt-2 flex items-center justify-between text-[11px] text-neutral-500">
                <span>
                  {live.maxCouponDiscount
                    ? `쿠폰 최대 ${compactCount(live.maxCouponDiscount)}원 할인`
                    : "라이브 단독 혜택"}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1",
                    live.isReserved && "text-secondary"
                  )}
                >
                  <LiveIcon name="bell" size={13} />
                  {live.isReserved ? "알림 신청됨" : "알림신청"}
                </span>
              </span>
            </Link>
          </li>
        ))}
        {lives === null
          ? [0, 1, 2].map((key) => (
              <li key={key} className="h-72 animate-pulse rounded-2xl bg-white/70" />
            ))
          : null}
      </ul>
    </section>
  );
}

function dayLabel(iso: string) {
  const zone = "Asia/Seoul";
  const day = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(date);
  const target = day(new Date(iso));
  const today = new Date();
  if (target === day(today)) return "오늘";
  if (target === day(new Date(today.getTime() + 86_400_000))) return "내일";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: zone,
    month: "numeric",
    day: "numeric",
  }).format(new Date(iso));
}
