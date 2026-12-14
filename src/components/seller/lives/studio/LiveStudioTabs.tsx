"use client";

import Image from "@/components/shared/media/AppImage";
import { useState } from "react";

import { studioCardClass, studioInputClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  LIVE_STATUS_LABEL,
  SELLER_LIVE_RULES,
  liveCategoryLabel,
  liveClock,
  liveDayLong,
} from "@/lib/seller/sellerLiveRules";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";

import { LiveStudioChat } from "./LiveStudioChat";
import type { StudioPhase } from "./LiveStage";
import type { StudioChat } from "./useStudioChat";

type TabKey = "detail" | "products" | "chat" | "notice";

const TABS: { key: TabKey; label: string }[] = [
  { key: "detail", label: "상세 정보" },
  { key: "products", label: "상품 및 쿠폰 정보" },
  { key: "chat", label: "채팅 및 접속자 정보" },
  { key: "notice", label: "판매자 공지" },
];

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;

/** 방송 정보 카드 (EXCLUSIVE SHOW · 제목 · 설명 · 해시태그 · ON-AIR CREW) */
export function LiveInfoCard({ detail }: { detail: LiveDetailBody }) {
  return (
    <section aria-labelledby="live-info" className={cn(studioCardClass, "p-5")}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex h-6 items-center rounded-full bg-primary px-2.5 font-mono text-[10px] font-bold tracking-wider text-accent">
          EXCLUSIVE SHOW
        </span>
        <span className="inline-flex h-6 items-center gap-1 rounded-full bg-tertiary px-2.5 text-[11px] font-semibold text-secondary">
          <DashboardIcon name="clock" size={11} />
          {liveDayLong(detail.scheduledStartAt)} {liveClock(detail.scheduledStartAt)} -{" "}
          {liveClock(detail.scheduledEndAt)}
        </span>
      </div>
      {detail.shop ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500">
          <DashboardIcon name="store" size={13} />
          {detail.shop.name}
        </p>
      ) : null}
      <h2 id="live-info" className="mt-1 text-lg font-bold text-neutral sm:text-xl">
        {detail.title}
      </h2>
      {detail.description ? (
        <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 sm:text-[13px]">
          {detail.description}
        </p>
      ) : null}
      {detail.hashtags.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {detail.hashtags.map((tag) => (
            <li key={tag} className="rounded-md bg-surface px-2 py-1 text-[11px] text-neutral-700">
              #{tag.replace(/^#+/, "")}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 border-t border-line-soft pt-4">
        <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-neutral-400">
          ON-AIR CREW
        </p>
        <ul className="mt-2.5 flex flex-wrap gap-3">
          {detail.hosts.map((host) => (
            <li key={host.nickname} className="flex items-center gap-2">
              <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-tertiary text-xs font-bold text-secondary">
                {host.profileImageUrl ? (
                  <Image
                    src={host.profileImageUrl}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                ) : (
                  host.nickname.slice(0, 1)
                )}
              </span>
              <span className="text-xs font-medium text-neutral">{host.nickname}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type LiveStudioTabsProps = {
  shopUuid: string;
  chat: StudioChat;
  detail: LiveDetailBody;
  phase: StudioPhase;
  chatEnabled: boolean;
  onChatToggle: (enabled: boolean) => void;
  chatSaving: boolean;
  onSaveNotice: (content: string) => Promise<boolean>;
  onDeleteNotice: () => Promise<boolean>;
};

/** 상세 정보 · 상품 및 쿠폰 · 채팅 및 접속자 · 판매자 공지 */
export function LiveStudioTabs(props: LiveStudioTabsProps) {
  // 방송 전에는 채팅이 없다. 방송 중·종료 뒤에는 모든 탭을 볼 수 있다 (종료 뒤에는 읽기만)
  const tabs = TABS.filter((item) => props.phase !== "prepare" || item.key !== "chat");
  const [picked, setTab] = useState<TabKey>("detail");
  const tab = tabs.some((item) => item.key === picked) ? picked : "detail";
  return (
    <section aria-label="방송 정보" className={cn(studioCardClass, "overflow-hidden")}>
      <div
        role="tablist"
        aria-label="방송 정보 보기"
        className="flex overflow-x-auto border-b border-line-soft px-2 [scrollbar-width:none] sm:px-3"
      >
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              id={`studio-tab-${item.key}`}
              aria-selected={active}
              aria-controls={`studio-panel-${item.key}`}
              onClick={() => setTab(item.key)}
              className={cn(
                "relative h-12 shrink-0 px-3 text-xs whitespace-nowrap transition-colors sm:px-4 sm:text-[13px]",
                active ? "font-bold text-primary" : "text-neutral-500 hover:text-neutral"
              )}
            >
              {item.label}
              {active ? (
                <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
              ) : null}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`studio-panel-${tab}`}
        aria-labelledby={`studio-tab-${tab}`}
        className="p-4 sm:p-5"
      >
        {tab === "detail" ? <DetailPanel {...props} /> : null}
        {tab === "products" ? <ProductCouponPanel detail={props.detail} /> : null}
        {tab === "chat" ? (
          <LiveStudioChat
            chat={props.chat}
            detail={props.detail}
            phase={props.phase}
            chatEnabled={props.chatEnabled}
            onToggle={props.onChatToggle}
            saving={props.chatSaving}
          />
        ) : null}
        {tab === "notice" ? (
          <NoticePanel
            key={props.detail.notice?.content ?? ""}
            detail={props.detail}
            readOnly={props.phase === "ended"}
            onSave={props.onSaveNotice}
            onDelete={props.onDeleteNotice}
          />
        ) : null}
      </div>
    </section>
  );
}

function DetailPanel({ detail, chatEnabled }: LiveStudioTabsProps) {
  const autoCancel = new Date(
    Date.parse(detail.scheduledStartAt) + SELLER_LIVE_RULES.autoCancelMinutes * 60_000
  ).toISOString();
  const rows = [
    { label: "진행 상태", value: LIVE_STATUS_LABEL[detail.status] },
    { label: "카테고리", value: liveCategoryLabel(detail.category) },
    {
      label: "방송 일정",
      value: `${liveDayLong(detail.scheduledStartAt)} ${liveClock(detail.scheduledStartAt)} - ${liveClock(detail.scheduledEndAt)}`,
    },
    {
      label: "자동 취소",
      value: detail.startedAt
        ? "해당 없음 (방송 시작됨)"
        : `${liveClock(autoCancel)}까지 시작하지 않으면`,
    },
    {
      label: "실제 방송",
      value: detail.startedAt
        ? `${liveClock(detail.startedAt)} - ${detail.endedAt ? liveClock(detail.endedAt) : "진행 중"}`
        : "시작 전",
    },
    { label: "채팅", value: chatEnabled ? "켜짐" : "꺼짐" },
    { label: "호스트", value: `${detail.hosts.length}명` },
    {
      label: "연결 상품 · 쿠폰",
      value: `${detail.products.length}개 · ${detail.coupons.length}개`,
    },
  ];
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-baseline justify-between gap-3 border-b border-line-soft pb-2.5"
        >
          <dt className="shrink-0 text-xs text-neutral-500">{row.label}</dt>
          <dd className="text-right text-xs font-semibold text-neutral">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProductCouponPanel({ detail }: { detail: LiveDetailBody }) {
  const viewers = detail.viewerCount ?? 0;
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div>
        <h3 className="mb-2.5 flex items-center justify-between text-xs font-bold text-neutral">
          방송 상품
          <span className="font-normal text-neutral-400">{detail.products.length}개</span>
        </h3>
        <ol className="flex flex-col gap-2">
          {detail.products.map((product, index) => (
            <li
              key={`${product.productId}-${product.productOptionId}`}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-2.5",
                index === 0 ? "border-secondary/50 bg-tertiary/30" : "border-line-soft bg-white"
              )}
            >
              <span className="w-5 text-center font-mono text-[11px] font-bold text-neutral-400">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-page">
                {product.imageUrl ? (
                  <Image src={product.imageUrl} alt="" fill sizes="48px" className="object-cover" />
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  {index === 0 ? (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold text-white">
                      <DashboardIcon name="pin" size={9} />
                      대표
                    </span>
                  ) : null}
                  <span className="truncate text-[13px] font-semibold text-neutral">
                    {product.productName}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-neutral-500">
                  {product.optionName ?? "옵션 없음"}
                </span>
              </span>
              <span className="shrink-0 text-right">
                {product.discountRate > 0 ? (
                  <span className="block text-[10px] text-neutral-400 line-through">
                    {won(product.price)}
                  </span>
                ) : null}
                <span className="block text-xs font-bold text-neutral">
                  {product.discountRate > 0 ? (
                    <span className="mr-1 text-secondary">{product.discountRate}%</span>
                  ) : null}
                  {won(product.salePrice)}
                </span>
                {product.stockStatus === "SOLD_OUT" ? (
                  <span className="text-[10px] font-semibold text-neutral-400">품절</span>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h3 className="mb-2.5 flex items-center justify-between text-xs font-bold text-neutral">
          라이브 쿠폰
          <span className="font-normal text-neutral-400">
            공개 {detail.coupons.filter((item) => item.unlocked).length}/{detail.coupons.length}
          </span>
        </h3>
        {detail.coupons.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-8 text-center text-xs text-neutral-500">
            연결한 쿠폰이 없어요.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {detail.coupons.map((coupon) => {
              const progress =
                coupon.unlockViewerCount > 0
                  ? Math.min(100, Math.round((viewers / coupon.unlockViewerCount) * 100))
                  : 100;
              return (
                <li
                  key={coupon.couponId}
                  className="flex items-stretch overflow-hidden rounded-xl border border-line-soft"
                >
                  <span
                    className={cn(
                      "flex w-20 shrink-0 flex-col items-center justify-center px-2 text-center",
                      coupon.unlocked ? "bg-primary text-white" : "bg-surface text-neutral-500"
                    )}
                  >
                    <span className="text-sm font-bold tabular-nums">
                      {coupon.discountType === "PERCENT"
                        ? `${coupon.discountValue}%`
                        : `${coupon.discountValue.toLocaleString("ko-KR")}원`}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 border-l border-dashed border-line-soft bg-white px-3 py-2.5">
                    <span className="block truncate text-xs font-semibold text-neutral">
                      {coupon.name}
                    </span>
                    <span className="mt-1 flex items-center gap-1 text-[11px] text-neutral-500">
                      <DashboardIcon
                        name={coupon.unlocked ? "checkCircle" : "lock"}
                        size={11}
                        className={coupon.unlocked ? "text-secondary" : undefined}
                      />
                      {coupon.unlocked
                        ? "시청자에게 공개됨"
                        : `시청자 ${coupon.unlockViewerCount.toLocaleString("ko-KR")}명 돌파 시 공개`}
                    </span>
                    {!coupon.unlocked && coupon.unlockViewerCount > 0 ? (
                      <span
                        className="mt-1.5 block h-1 overflow-hidden rounded-full bg-page"
                        role="progressbar"
                        aria-label={`${coupon.name} 공개까지`}
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span
                          className="block h-full rounded-full bg-secondary"
                          style={{ width: `${progress}%` }}
                        />
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function NoticePanel({
  detail,
  readOnly,
  onSave,
  onDelete,
}: {
  detail: LiveDetailBody;
  readOnly: boolean;
  onSave: (content: string) => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}) {
  const [content, setContent] = useState(detail.notice?.content ?? "");
  const [busy, setBusy] = useState(false);
  const max = SELLER_LIVE_RULES.noticeMax;
  if (readOnly) {
    return (
      <div className="rounded-xl bg-page px-4 py-3.5">
        <p className="text-xs font-semibold text-neutral">방송 화면 공지</p>
        <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
          {detail.notice?.content ?? "방송 중에 올린 공지가 없어요."}
        </p>
        <p className="mt-2 text-[11px] text-neutral-400">끝난 방송의 공지는 바꿀 수 없어요.</p>
      </div>
    );
  }
  const run = async (task: () => Promise<boolean>) => {
    setBusy(true);
    await task();
    setBusy(false);
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void run(() => onSave(content));
      }}
      className="flex flex-col gap-3"
    >
      <div>
        <label
          htmlFor="studio-notice"
          className="mb-1.5 flex items-center justify-between text-xs font-semibold text-neutral"
        >
          방송 화면 공지
          <span className="font-mono text-[10px] font-normal text-neutral-400">
            {content.trim().length}/{max}
          </span>
        </label>
        <textarea
          id="studio-notice"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={max}
          rows={2}
          placeholder="시청자 화면 위쪽에 보여 줄 공지를 적어 주세요. (예: 20시 정각 한정 수량 오픈!)"
          className={cn(studioInputClass, "h-auto resize-none py-3 leading-relaxed")}
        />
        <p className="mt-1.5 text-[11px] text-neutral-500">
          {detail.notice?.updatedAt
            ? `지금 공지: ${liveClock(detail.notice.updatedAt)}에 올림`
            : "지금 올린 공지가 없어요."}
        </p>
      </div>
      <div className="flex justify-end gap-2">
        {detail.notice ? (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                const done = await onDelete();
                if (done) setContent("");
                return done;
              })
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-medium text-neutral-700 hover:border-danger hover:text-danger disabled:opacity-50"
          >
            <DashboardIcon name="trash" size={13} />
            공지 내리기
          </button>
        ) : null}
        <button
          type="submit"
          disabled={busy || !content.trim()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-800 disabled:opacity-50"
        >
          <DashboardIcon name="bell" size={13} />
          {detail.notice ? "공지 바꾸기" : "공지 올리기"}
        </button>
      </div>
    </form>
  );
}
