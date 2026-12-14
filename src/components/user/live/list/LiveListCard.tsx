"use client";

import Link from "next/link";
import { useState, useTransition, type MouseEvent } from "react";

import { toggleLiveReservationAction } from "@/actions/user/mypageActions";
import { LoginRequiredDialog } from "@/components/shared/feedback/LoginRequiredDialog";
import { NoticeDialog } from "@/components/shared/feedback/NoticeDialog";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { MypageImage } from "@/components/user/mypage/common/MypageImage";
import { LOGIN_REQUIRED_MESSAGE } from "@/lib/api/apiErrors";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import { daysUntil, formatMonthDay, formatMonthDayWeekTime } from "@/lib/user/mypageFormat";
import type { LiveListItem } from "@/service/live/list/liveListPort";

import type { LiveListView } from "./liveListUrl";

/** browse = 라이브 목록(/lives), manage = 마이페이지 라이브 예약 관리 */
export type LiveCardVariant = "browse" | "manage";

const pill = "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium";
const darkPill = cn(pill, "bg-primary/85 text-white backdrop-blur-sm");

function dayOfWeek(iso: string | null) {
  // 4월 28일 (월) 오후 8시 → 4월 28일 (월)
  return formatMonthDayWeekTime(iso).replace(/\s(오전|오후).*$/, "");
}

/** 로그인 안내 창을 띄운 이유 → 안내 문구 · 로그인 뒤 돌아올 곳 */
type LoginPrompt = { feature: string; callbackPath: string } | null;

/**
 * 라이브 카드 한 장 (그리드 / 목록 보기)
 * - 비회원: 카드 · 예약하기를 누르면 "로그인이 필요합니다" 창 (로그인하기 / 취소)
 * - 회원: 예약하기를 누르면 바로 예약되고 "예약이 완료되었습니다" 창
 */
export function LiveListCard({
  live,
  now,
  variant,
  view,
  loggedIn,
}: {
  live: LiveListItem;
  now: number;
  variant: LiveCardVariant;
  view: LiveListView;
  /** 로그인한 회원인지 (라이브 시청 · 예약은 회원만) */
  loggedIn: boolean;
}) {
  const [reserved, setReserved] = useState(loggedIn && live.reserved);
  const [error, setError] = useState<string | null>(null);
  const [loginPrompt, setLoginPrompt] = useState<LoginPrompt>(null);
  const [reservedNotice, setReservedNotice] = useState(false);
  const [pending, startTransition] = useTransition();
  const days = daysUntil(live.scheduledStartAt, now);
  const href = `/lives/${encodeURIComponent(live.liveId)}`;
  const ended = live.status === "ENDED";

  /** 비회원이 카드를 누르면 상세로 가지 않고 안내 창을 띄운다 */
  const guardWatch = (event: MouseEvent) => {
    if (loggedIn) return;
    event.preventDefault();
    setLoginPrompt({ feature: "라이브 시청", callbackPath: href });
  };

  const toggle = () => {
    setError(null);
    if (!loggedIn) {
      setLoginPrompt({ feature: "라이브 예약", callbackPath: "/lives" });
      return;
    }
    const reserve = !reserved;
    startTransition(async () => {
      const done = await toggleLiveReservationAction(live.liveId, reserve);
      if (!done.ok) {
        // 세션이 끝났으면 로그인 안내, 그 밖의 실패는 오류 창
        if (done.message === LOGIN_REQUIRED_MESSAGE || done.message.includes("로그인")) {
          setLoginPrompt({ feature: "라이브 예약", callbackPath: "/lives" });
        } else {
          setError(done.message);
        }
        return;
      }
      setReserved(done.data);
      if (reserve && done.data) setReservedNotice(true);
    });
  };

  const reserveButton = (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={reserved}
      className={cn(
        pill,
        "disabled:opacity-60",
        variant === "manage"
          ? "bg-primary/85 text-white backdrop-blur-sm"
          : reserved
            ? "bg-accent-soft text-secondary"
            : "bg-white/90 text-neutral"
      )}
    >
      {variant === "manage" && live.scheduledStartAt && (
        <span>{dayOfWeek(live.scheduledStartAt)}</span>
      )}
      <MypageIcon name="bellRing" size={14} />
      {variant === "manage"
        ? reserved
          ? "예약 중"
          : "예약하기"
        : reserved
          ? "라이브 예약 중"
          : "라이브 예약하기"}
    </button>
  );

  const thumbnail = (
    <div
      className={cn(
        "relative overflow-hidden bg-surface",
        view === "grid" ? "aspect-[8/5]" : "aspect-[8/5] w-full sm:w-72 sm:shrink-0"
      )}
    >
      {live.thumbnailUrl && (
        <MypageImage
          src={live.thumbnailUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 320px, 90vw"
          className={cn("object-cover", ended && "brightness-90")}
        />
      )}
      <Link href={href} onClick={guardWatch} aria-label={live.title} className="absolute inset-0" />

      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        {live.status === "LIVE" && (
          <span className={cn(pill, "bg-danger text-white")}>
            <span className="size-1.5 rounded-full bg-white" />
            LIVE
          </span>
        )}
        {live.status === "WAITING" && (
          <span className={cn(pill, "bg-white font-mono text-neutral")}>
            {days !== null && days > 0 ? `D-${days}` : "D-DAY"}
          </span>
        )}
        {ended && <span className={darkPill}>라이브 종료</span>}

        <span className="pointer-events-auto flex gap-1.5">
          {live.status === "LIVE" && (
            <>
              <span className={darkPill}>
                {formatMonthDay(live.startedAt ?? live.scheduledStartAt)}
              </span>
              {live.viewerCount !== null && (
                <span className={cn(darkPill, "font-mono")}>
                  <MypageIcon name="eye" size={13} />
                  {formatCount(live.viewerCount)}명
                </span>
              )}
            </>
          )}
          {live.status === "WAITING" && reserveButton}
          {ended && (
            <span className={darkPill}>
              {formatMonthDayWeekTime(live.startedAt ?? live.scheduledStartAt)}
            </span>
          )}
        </span>
      </div>

      {live.productCount > 0 && (
        <span
          className={cn(
            "pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-xl py-1.5 pr-3 pl-1.5 text-xs",
            variant === "manage" ? "bg-primary/85 text-white" : "bg-white/85 text-neutral-700"
          )}
        >
          <span className="relative size-7 overflow-hidden rounded-md bg-white">
            {live.productThumbnails[0] && (
              <MypageImage
                src={live.productThumbnails[0]}
                alt=""
                fill
                sizes="28px"
                className="object-cover"
              />
            )}
          </span>
          연관 상품{" "}
          <b className={variant === "manage" ? "text-white" : "text-secondary"}>
            {formatCount(live.productCount)}개
          </b>
        </span>
      )}
    </div>
  );

  const benefit = ended ? (
    <p className="flex items-center gap-2 bg-surface px-4 py-3 text-xs text-neutral-700">
      <MypageIcon name="history" size={15} />
      다시보기 VOD 서비스 준비 중
    </p>
  ) : live.maxCouponDiscount ? (
    <p className="flex items-center gap-2 bg-surface px-4 py-3 text-xs text-secondary">
      <MypageIcon name="gift" size={15} />
      라이브 전용 최대 <b>{formatCount(live.maxCouponDiscount)}원</b> 할인 쿠폰
    </p>
  ) : view === "grid" ? (
    // 혜택이 없어도 같은 높이의 빈 줄을 둬서 옆 카드와 제목 줄을 맞춘다
    <p aria-hidden="true" className="invisible flex items-center gap-2 px-4 py-3 text-xs">
      <MypageIcon name="gift" size={15} />-
    </p>
  ) : null;

  return (
    <article
      className={cn(
        // 그리드에서 같은 줄 카드끼리 높이를 맞춘다 (li 가 flex 라 h-full 로 늘어난다)
        "flex h-full w-full overflow-hidden rounded-2xl bg-white shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)]",
        view === "grid" ? "flex-col" : "flex-col sm:flex-row"
      )}
    >
      {thumbnail}
      <div className="flex min-w-0 flex-1 flex-col">
        {benefit}
        <div className="flex flex-1 flex-col px-4 pt-4 pb-5">
          <p className="truncate text-xs text-neutral-500">{live.shopName}</p>
          {/* 제목은 한 줄이어도 두 줄 높이를 차지한다 → 카드 높이가 글자 수에 따라 달라지지 않는다 */}
          <h3 className="mt-1.5 line-clamp-2 min-h-[2lh] text-lg leading-snug font-semibold break-keep text-neutral">
            <Link href={href} onClick={guardWatch} className="hover:text-primary">
              {live.title}
            </Link>
          </h3>
          {(live.hashtags.length > 0 || view === "grid") && (
            <p className="mt-2 flex h-[1lh] flex-wrap gap-x-3 overflow-hidden text-xs text-secondary">
              {live.hashtags.map((tag) => (
                <span key={tag} className="max-w-full truncate">
                  #{tag.replace(/^#+/, "")}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>

      {loginPrompt && (
        <LoginRequiredDialog
          open
          onClose={() => setLoginPrompt(null)}
          feature={loginPrompt.feature}
          callbackPath={loginPrompt.callbackPath}
        />
      )}
      <NoticeDialog
        open={reservedNotice}
        onClose={() => setReservedNotice(false)}
        tone="success"
        title="예약이 완료되었습니다"
        message={`'${live.title}'\n방송이 시작되면 알림으로 알려 드릴게요.`}
      />
      <NoticeDialog
        open={Boolean(error)}
        onClose={() => setError(null)}
        tone="error"
        title="예약하지 못했어요"
        message={error ?? ""}
      />
    </article>
  );
}
