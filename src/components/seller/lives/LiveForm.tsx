"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";

import {
  cancelLiveAction,
  createLiveAction,
  updateLiveAction,
} from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import {
  SELLER_LIVE_RULES,
  validateLiveDraft,
  type LiveDraft,
  type LiveDraftField,
  type LiveSlot,
} from "@/lib/seller/sellerLiveRules";
import { useLocalDraft } from "@/lib/seller/useLocalDraft";
import type { ShopCoupon } from "@/service/coupon/manage/couponManagePort";
import type { LiveProduct } from "@/service/live/detail/liveDetailPort";
import type { SellerProduct } from "@/service/product/manage/productManagePort";

import { LiveCouponCreator } from "./LiveCouponCreator";
import { LiveCreateAside, LiveEditAside } from "./LiveFormAside";
import {
  LiveBasicSection,
  LiveCouponSection,
  LiveProductSection,
  LiveSettingSection,
} from "./LiveFormSections";

export type LiveFormProps = {
  shopUuid: string;
  products: SellerProduct[];
  /** 고를 상품이 없는 이유 (불러오기 실패 · 판매 중 상품 없음 등) */
  productsEmptyReason?: string | null;
  /** 고를 수 있는 라이브 쿠폰 */
  coupons: ShopCoupon[];
  /** 이 쇼핑몰의 다른 예정·방송 중 라이브 (겹침·개수 확인) */
  slots: LiveSlot[];
  now: number;
  initialDraft: LiveDraft;
} & (
  | { mode: "create" }
  | {
      mode: "edit";
      liveId: string;
      /** 수정할 수 없는 이유 (방송 직전·방송 중 등). null 이면 수정 가능 */
      lock: string | null;
      /** 방송 전인지. 시작했거나 끝난 라이브는 대기 표시 · 취소 버튼이 없다 */
      scheduled: boolean;
      /** 지금 연결된 상품 (수정 화면 콘솔의 대표 상품) */
      pinned: LiveProduct | null;
    }
);

/** 확인할 항목 순서 · 이름 · 이동할 곳 */
const FIELD_GUIDE: { field: LiveDraftField; label: string; anchor: string }[] = [
  { field: "title", label: "방송 제목", anchor: "live-title" },
  { field: "description", label: "방송 설명", anchor: "live-description" },
  { field: "schedule", label: "방송 일정", anchor: "live-schedule" },
  { field: "thumbnail", label: "썸네일", anchor: "live-basic" },
  { field: "category", label: "카테고리", anchor: "live-category" },
  { field: "hashtags", label: "해시태그", anchor: "live-hashtag" },
  { field: "hosts", label: "호스트", anchor: "live-hosts" },
  { field: "products", label: "상품 연결", anchor: "live-products" },
  { field: "coupons", label: "쿠폰", anchor: "live-coupons" },
];

/** 입력값 → 화면 항목 (손댄 항목만 바로 오류를 보여 준다) */
const FIELD_OF: Partial<Record<keyof LiveDraft, LiveDraftField>> = {
  title: "title",
  description: "description",
  date: "schedule",
  startTime: "schedule",
  endTime: "schedule",
  thumbnail: "thumbnail",
  category: "category",
  hashtags: "hashtags",
  hosts: "hosts",
  products: "products",
  couponIds: "coupons",
};

/** 지난 시각을 고르지 못하게 화면의 지금 시각을 30초마다 바꾼다 */
function useTicking(initial: number, intervalMs = 30_000) {
  const [now, setNow] = useState(initial);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** 라이브 생성 · 수정 화면 */
export function LiveForm(props: LiveFormProps) {
  const { shopUuid, products, coupons, slots, initialDraft } = props;
  const now = useTicking(props.now);
  const router = useRouter();
  const editing = props.mode === "edit";
  const liveId = props.mode === "edit" ? props.liveId : null;
  const lock = props.mode === "edit" ? props.lock : null;
  const [draft, setDraft] = useState(initialDraft);
  const [couponList, setCouponList] = useState(coupons);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Set<LiveDraftField>>(() => new Set());
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [saving, startSaving] = useTransition();
  // 들어올 때 임시 저장본이 있으면 불러오기를 권한다 (이 화면에서 저장한 직후에는 안 띄운다)
  const [offerLocal, setOfferLocal] = useState(true);
  const local = useLocalDraft<LiveDraft>(`livepick:live-edit:${shopUuid}:${liveId ?? "new"}`);
  const base = `/studio/${encodeURIComponent(shopUuid)}/lives`;

  const errors = useMemo(
    () => validateLiveDraft(draft, now, slots, liveId),
    [draft, now, slots, liveId]
  );
  const shownErrors = useMemo(
    () =>
      submitted
        ? errors
        : Object.fromEntries(
            Object.entries(errors).filter(([field]) => touched.has(field as LiveDraftField))
          ),
    [errors, submitted, touched]
  );
  const pending = FIELD_GUIDE.filter((item) => errors[item.field]);
  const problems = pending.length;
  // 예정 라이브가 이미 꽉 찼으면 만들 수 없다 (백엔드 SCHEDULED_LIVE_LIMIT_EXCEEDED)
  const scheduledFull =
    !editing && slots.filter((slot) => slot.waiting).length >= SELLER_LIVE_RULES.maxScheduledLives;

  const set = <K extends keyof LiveDraft>(key: K, value: LiveDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    const field = FIELD_OF[key];
    if (field) setTouched((prev) => (prev.has(field) ? prev : new Set(prev).add(field)));
  };

  /** 아직 안 된 항목으로 이동 */
  const goTo = (anchor: string) => {
    setSubmitted(true);
    const target = document.getElementById(anchor);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)
      target.focus({ preventScroll: true });
  };

  const message = (tone: "success" | "error" | "info", text: string) => setNotice({ tone, text });

  const submit = () => {
    setSubmitted(true);
    if (lock) {
      message("error", lock);
      return;
    }
    if (scheduledFull) {
      message(
        "error",
        `예정 라이브는 최대 ${SELLER_LIVE_RULES.maxScheduledLives}개까지 만들 수 있어요.`
      );
      return;
    }
    // 화면을 오래 열어 두었을 수 있어 누르는 순간의 시각으로 한 번 더 확인한다
    const latest = validateLiveDraft(draft, Date.now(), slots, liveId);
    const first = FIELD_GUIDE.find((item) => latest[item.field]);
    if (first) {
      message("error", latest[first.field] ?? "입력값을 확인해 주세요.");
      goTo(first.anchor);
      return;
    }
    startSaving(async () => {
      if (liveId === null) {
        const result = await createLiveAction(shopUuid, draft);
        if (!result.ok) {
          message("error", result.message);
          return;
        }
        local.clear();
        // 예약 완료 → STEP 02 장비 테스트 (통과해야 생성 완료)
        router.push(`${base}/${encodeURIComponent(result.data.liveId)}/test?from=create`);
        return;
      }
      const result = await updateLiveAction(
        shopUuid,
        liveId,
        draft,
        draft.chatEnabled !== initialDraft.chatEnabled
      );
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      local.clear();
      router.push(base);
      router.refresh();
    });
  };

  const cancelLive = () => {
    if (liveId === null) return;
    if (!window.confirm("이 라이브를 취소할까요? 취소한 라이브는 되돌릴 수 없어요.")) return;
    startSaving(async () => {
      const result = await cancelLiveAction(shopUuid, liveId);
      if (!result.ok) {
        message("error", result.message);
        return;
      }
      router.push(base);
      router.refresh();
    });
  };

  const saveLocal = () => {
    setOfferLocal(false);
    if (local.save(draft))
      message("success", "이 브라우저에 임시 저장했어요. 다시 들어오면 불러올 수 있어요.");
    else message("error", "임시 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.");
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <StudioPageHeading
        crumbs={["라이브 방송 스튜디오", "라이브 관리", editing ? "라이브 수정" : "라이브 생성"]}
        title={editing ? "라이브 수정" : "라이브 생성"}
        description={
          editing
            ? "방송 전 라이브의 정보·일정·연결 상품을 수정합니다. 방송 시작 직전에는 수정이 잠겨요."
            : "방송 정보와 일정을 예약한 뒤, 그 라이브의 스트림 키로 방송 장비 테스트를 통과하면 라이브 생성이 완료됩니다."
        }
        actions={
          editing ? (
            props.scheduled && (
              <>
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-tertiary px-3 text-xs font-semibold text-secondary">
                  <span className="size-1.5 rounded-full bg-secondary" aria-hidden="true" />
                  편성 대기중
                </span>
                <button
                  type="button"
                  onClick={cancelLive}
                  disabled={saving}
                  className={cn(
                    studioOutlineButtonClass,
                    "h-9 text-xs hover:border-danger hover:text-danger"
                  )}
                >
                  <DashboardIcon name="trash" size={14} />
                  라이브 취소하기
                </button>
              </>
            )
          ) : (
            <ol
              className="flex flex-wrap items-center gap-1.5 text-[11px]"
              aria-label="라이브 생성 단계"
            >
              <li
                aria-current="step"
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 font-semibold text-white"
              >
                <span className="font-mono text-accent">01</span> 라이브 정보 · 예약
              </li>
              <DashboardIcon name="chevronRight" size={13} className="text-neutral-400" />
              <li className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-neutral-500">
                <span className="font-mono">02</span> 방송 장비 테스트
              </li>
              <DashboardIcon name="chevronRight" size={13} className="text-neutral-400" />
              <li className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-neutral-500">
                <span className="font-mono">03</span> 생성 완료
              </li>
            </ol>
          )
        }
      />

      <StudioNoticeBar notice={notice} />
      {scheduledFull ? (
        <StudioNoticeBar
          notice={{
            tone: "error",
            text: `예정된 라이브가 이미 ${SELLER_LIVE_RULES.maxScheduledLives}개라 새 라이브를 만들 수 없어요. 예정 라이브를 진행하거나 취소한 뒤 만들어 주세요.`,
          }}
        />
      ) : null}
      {lock ? <StudioNoticeBar notice={{ tone: "info", text: lock }} /> : null}
      {offerLocal && local.saved && !lock ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-4 py-3 text-xs text-neutral-700">
          <span>이 브라우저에 임시 저장한 내용이 있어요.</span>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (local.saved) setDraft(local.saved);
                setOfferLocal(false);
                message("info", "임시 저장한 내용을 불러왔어요. 사진은 다시 확인해 주세요.");
              }}
              className="font-semibold text-secondary hover:underline"
            >
              불러오기
            </button>
            <button
              type="button"
              onClick={() => {
                local.clear();
                setOfferLocal(false);
              }}
              className="text-neutral-500 hover:text-danger"
            >
              지우기
            </button>
          </span>
        </div>
      ) : null}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <form
          id="live-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="flex min-w-0 flex-col gap-5"
        >
          <fieldset disabled={Boolean(lock)} className="flex min-w-0 flex-col gap-5">
            <LiveBasicSection
              shopUuid={shopUuid}
              draft={draft}
              errors={shownErrors}
              now={now}
              slots={slots}
              exceptLiveId={liveId}
              onChange={set}
              onMessage={message}
            />
            <LiveSettingSection draft={draft} onChange={set} />
            <LiveProductSection
              draft={draft}
              errors={shownErrors}
              products={products}
              emptyReason={props.productsEmptyReason ?? null}
              onChange={set}
              onMessage={message}
            />
            <LiveCouponSection
              draft={draft}
              errors={shownErrors}
              coupons={couponList}
              onChange={set}
            >
              <LiveCouponCreator
                shopUuid={shopUuid}
                now={now}
                liveDate={draft.date}
                disabled={draft.couponIds.length >= SELLER_LIVE_RULES.couponMax}
                onCreated={(created, all) => {
                  setCouponList(
                    all.filter(
                      (item) =>
                        item.couponType === "LIVE" &&
                        item.status !== "ENDED" &&
                        item.status !== "INACTIVE"
                    )
                  );
                  if (created.couponType !== "LIVE") {
                    // 일반 쿠폰은 라이브에 연결할 수 없다 (쿠폰 관리 목록에만 추가)
                    message(
                      "info",
                      `"${created.couponName}" 일반 쿠폰을 만들었어요. 라이브에는 라이브 쿠폰만 연결돼요.`
                    );
                    return;
                  }
                  set("couponIds", [...draft.couponIds, created.shopCouponId]);
                  message(
                    "success",
                    `"${created.couponName}" 라이브 쿠폰을 만들고 이 라이브에 연결했어요.`
                  );
                }}
              />
            </LiveCouponSection>
          </fieldset>
        </form>

        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
          {props.mode === "edit" ? (
            <LiveEditAside
              shopUuid={shopUuid}
              liveId={props.liveId}
              draft={draft}
              slots={slots}
              now={now}
              pinned={props.pinned}
            />
          ) : (
            <LiveCreateAside draft={draft} slots={slots} />
          )}
        </aside>
      </div>

      {/* 아래 고정 줄 */}
      <div className="sticky bottom-0 z-20 -mx-4 border-t border-line-soft bg-white/95 backdrop-blur sm:-mx-6 lg:-mx-8">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              href={base}
              className="inline-flex items-center gap-1.5 font-medium text-neutral-700 hover:text-secondary"
            >
              <DashboardIcon name="arrowLeft" size={14} />
              취소 및 목록으로
            </Link>
            {problems === 0 ? (
              <span className="flex items-center gap-1.5 text-secondary" role="status">
                <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                모든 항목이 확인되었어요.
              </span>
            ) : (
              <span className="flex flex-wrap items-center gap-1.5 text-amber-700" role="status">
                <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                확인할 항목 {problems}개:
                {pending.map((item) => (
                  <button
                    key={item.field}
                    type="button"
                    onClick={() => goTo(item.anchor)}
                    title={errors[item.field]}
                    className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    {item.label}
                  </button>
                ))}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {editing ? (
              <button
                type="button"
                onClick={saveLocal}
                disabled={Boolean(lock)}
                className={cn(studioOutlineButtonClass, "h-10 text-xs")}
              >
                <DashboardIcon name="bookmark" size={14} />
                임시 저장
              </button>
            ) : null}
            <button
              type="submit"
              form="live-form"
              disabled={saving || Boolean(lock) || problems > 0 || scheduledFull}
              title={problems > 0 ? "확인할 항목을 모두 채우면 누를 수 있어요." : undefined}
              className={cn(studioPrimaryButtonClass, "h-10 text-xs disabled:cursor-not-allowed")}
            >
              <DashboardIcon name="check" size={14} />
              {saving ? "저장 중…" : editing ? "수정 완료 · 저장하기" : "예약하고 장비 테스트"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
