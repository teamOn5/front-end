"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";

import { preflightAction } from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioCardClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { liveCategoryLabel, liveClock, liveDayLong } from "@/lib/seller/sellerLiveRules";
import type { LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import type { SellerLivePreflight } from "@/service/live/seller/sellerLivePort";

import { SecretRow } from "./LiveCheckPanel";
import { LiveStage } from "./LiveStage";

/** OBS 연결을 기다리는 동안 송출 점검(LIVE-10)을 자주 본다 */
const PREFLIGHT_MS = 3_000;

type LiveEquipmentTestProps = {
  shopUuid: string;
  detail: LiveDetailBody;
  initialPreflight: SellerLivePreflight | null;
  /** 라이브 생성 화면에서 바로 넘어왔는지 (단계 표시) */
  fromCreate: boolean;
  now: number;
};

type Step = { label: string; state: "done" | "current" | "todo" };

/**
 * STEP 02 방송 장비 테스트. 예약한 라이브의 스트림 키로 OBS 송출을 확인한다.
 * 백엔드(live-service) 흐름
 * - 송출 점검 LIVE-10 이 이 라이브의 streamKey · ingestUrl(rtmps) · ingestConnected 를 준다.
 * - OBS 송출이 들어오면(Nginx-RTMP on_publish) ingestConnected = true, 처음 송출 시각(ingestCheckedAt)이 남는다 = 테스트 통과.
 * - 예정 시각이 지나면 점검 기록이 있는 라이브만 READY 가 되고, 송출이 붙어 있어야 방송을 시작할 수 있다.
 */
export function LiveEquipmentTest({
  shopUuid,
  detail,
  initialPreflight,
  fromCreate,
  now,
}: LiveEquipmentTestProps) {
  const router = useRouter();
  const [preflight, setPreflight] = useState(initialPreflight);
  const [checkedAt, setCheckedAt] = useState<number | null>(initialPreflight ? now : null);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [checking, startChecking] = useTransition();
  const base = `/studio/${encodeURIComponent(shopUuid)}/lives`;
  const liveId = detail.liveId;

  const connected = Boolean(preflight?.ingestConnected);
  // 지금 송출이 들어오거나, 전에 한 번이라도 송출 점검 기록이 남았으면 통과
  const passed = connected || preflight?.ingestChecked === true || preflight?.status === "READY";

  const recheck = useCallback(() => {
    startChecking(async () => {
      const result = await preflightAction(shopUuid, liveId);
      setCheckedAt(Date.now());
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      setNotice(null);
      setPreflight(result.data);
    });
  }, [shopUuid, liveId]);

  // 연결된 뒤에도 계속 본다 (송출이 끊기거나 방송이 시작될 수 있다)
  useEffect(() => {
    const timer = setInterval(recheck, PREFLIGHT_MS);
    return () => clearInterval(timer);
  }, [recheck]);

  // 방송이 시작되면 이 화면에 남지 않고 대시보드(실시간 화면 · 종료 버튼)로 간다
  const onAir = preflight?.status === "RUNNING" || preflight?.status === "PAUSED";
  useEffect(() => {
    if (onAir) router.replace(`${base}/${encodeURIComponent(liveId)}`);
  }, [onAir, router, base, liveId]);

  const steps: Step[] = [
    { label: "라이브 정보 · 예약", state: "done" },
    { label: "방송 장비 테스트", state: passed ? "done" : "current" },
    { label: "생성 완료", state: passed ? "current" : "todo" },
  ];

  const checks = [
    {
      label: "송출 서버 연결",
      detail: connected
        ? "OBS 영상이 송출 서버에 들어오고 있어요."
        : passed
          ? "테스트를 통과한 라이브예요. 다시 확인하려면 OBS 송출을 켜 주세요."
          : "OBS 에서 [방송 시작] 을 눌러 송출해 주세요.",
      ok: passed,
    },
    {
      label: "미리보기 영상 수신",
      detail: previewPlaying
        ? "미리보기에 영상이 나오고 있어요. 화면·소리 상태를 확인해 주세요."
        : "송출이 연결되면 미리보기에 영상이 나와요. 1분 정도 늦게 나타날 수 있어요.",
      ok: previewPlaying,
    },
    {
      label: "방송 시작 가능 시각",
      detail: `${liveDayLong(detail.scheduledStartAt)} ${liveClock(detail.scheduledStartAt)} 부터 방송 시작 버튼이 열려요. ${liveClock(new Date(Date.parse(detail.scheduledStartAt) + 10 * 60_000).toISOString())}까지 시작하지 않으면 자동 취소돼요.`,
      ok: passed,
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <StudioPageHeading
        crumbs={["라이브 방송 스튜디오", "라이브 관리", fromCreate ? "라이브 생성" : "장비 테스트"]}
        title="방송 장비 테스트"
        description="예약한 라이브의 스트림 키로 OBS 송출을 확인합니다. 테스트를 통과해야 라이브 생성이 완료돼요."
        actions={
          <ol
            className="flex flex-wrap items-center gap-1.5 text-[11px]"
            aria-label="라이브 생성 단계"
          >
            {steps.map((step, index) => (
              <li key={step.label} className="flex items-center gap-1.5">
                {index > 0 ? (
                  <DashboardIcon name="chevronRight" size={13} className="text-neutral-400" />
                ) : null}
                <span
                  aria-current={step.state === "current" ? "step" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full px-3",
                    step.state === "current" && "bg-primary font-semibold text-white",
                    step.state === "done" && "bg-tertiary font-semibold text-secondary",
                    step.state === "todo" && "border border-line bg-white text-neutral-500"
                  )}
                >
                  {step.state === "done" ? (
                    <DashboardIcon name="check" size={12} />
                  ) : (
                    <span className="font-mono">{String(index + 1).padStart(2, "0")}</span>
                  )}
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        }
      />

      <StudioNoticeBar notice={notice} />

      <p className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs font-semibold text-danger sm:text-sm">
        <DashboardIcon name="alert" size={16} className="mt-px shrink-0 sm:mt-0.5" />
        주의: 미리보기는 송출보다 1분 정도 늦게 나타날 수 있어요.
      </p>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <LiveStage
            detail={detail}
            preflight={preflight}
            phase="prepare"
            chatEnabled
            now={now}
            onPlayingChange={setPreviewPlaying}
          />
          <section aria-labelledby="obs-guide" className={cn(studioCardClass, "p-5")}>
            <h2 id="obs-guide" className="text-sm font-bold text-neutral">
              OBS 로 테스트하는 방법
            </h2>
            <ol className="mt-3.5 grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: "방송 설정 열기",
                  text: "OBS [설정] → [방송] 에서 서비스를 [사용자 지정] 으로 골라요.",
                },
                {
                  title: "서버 · 스트림 키 넣기",
                  text: "오른쪽 송출 서버 주소와 스트림 키를 복사해 그대로 붙여 넣어요.",
                },
                {
                  title: "방송 시작 누르기",
                  text: "OBS 의 [방송 시작] 을 누르면 미리보기에 영상이 나와요. 1분 정도 늦게 나타날 수 있어요.",
                },
              ].map((item, index) => (
                <li key={item.title} className="rounded-xl bg-page p-3.5">
                  <span className="font-mono text-[11px] font-bold text-secondary">
                    STEP {index + 1}
                  </span>
                  <p className="mt-1 text-xs font-semibold text-neutral">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">{item.text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[11px] text-neutral-500">
              권장 송출: 1080×1920 (세로 9:16) · 30fps. 테스트 영상은 시청자에게 보이지 않아요.
            </p>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-5 xl:sticky xl:top-[calc(var(--header-h)+1rem)]">
          <section aria-labelledby="test-result" className={cn(studioCardClass, "p-5")}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-secondary">
                  EQUIPMENT TEST
                </p>
                <h2 id="test-result" className="mt-1 text-sm font-bold text-neutral">
                  장비 테스트 결과
                </h2>
              </div>
              <span
                role="status"
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 font-mono text-[10px] font-bold",
                  passed ? "bg-tertiary text-secondary" : "bg-amber-50 text-amber-700"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    passed ? "bg-accent" : "animate-pulse bg-amber-500"
                  )}
                  aria-hidden="true"
                />
                {passed ? "PASSED" : "WAITING"}
              </span>
            </div>
            <ul className="mt-4 flex flex-col divide-y divide-line-soft">
              {checks.map((check) => (
                <li key={check.label} className="flex items-start gap-3 py-2.5 first:pt-0">
                  <span
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                      check.ok ? "bg-tertiary text-secondary" : "bg-amber-50 text-amber-600"
                    )}
                    aria-hidden="true"
                  >
                    <DashboardIcon name={check.ok ? "check" : "clock"} size={12} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-neutral">{check.label}</span>
                    <span className="mt-0.5 block text-[11px] leading-relaxed text-neutral-500">
                      {check.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {preflight ? (
              <div className="mt-3 flex flex-col gap-2 border-t border-line-soft pt-4">
                <p className="text-xs font-semibold text-neutral">OBS 송출 설정</p>
                <SecretRow label="송출 서버 (RTMP)" value={preflight.ingestUrl} />
                <SecretRow label="스트림 키" value={preflight.streamKey} secret />
                <p className="text-[11px] leading-relaxed text-neutral-500">
                  스트림 키는 이 라이브 전용이에요. 다른 사람에게 공유하지 마세요.
                </p>
              </div>
            ) : null}
            <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-neutral-400">
              <span>
                {checkedAt
                  ? `마지막 확인 ${new Date(checkedAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
                  : "확인 전"}
              </span>
              <button
                type="button"
                onClick={recheck}
                disabled={checking}
                className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline disabled:opacity-50"
              >
                <DashboardIcon
                  name="refresh"
                  size={12}
                  className={cn(checking && "animate-spin")}
                />
                다시 확인
              </button>
            </div>
          </section>

          <section aria-labelledby="test-live" className={cn(studioCardClass, "p-5")}>
            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-neutral-400">
              RESERVED LIVE
            </p>
            <h2 id="test-live" className="mt-1 text-sm font-bold text-neutral">
              {detail.title}
            </h2>
            <dl className="mt-3 flex flex-col gap-1.5 text-xs">
              {[
                {
                  label: "방송 일정",
                  value: `${liveDayLong(detail.scheduledStartAt)} ${liveClock(detail.scheduledStartAt)} - ${liveClock(detail.scheduledEndAt)}`,
                },
                { label: "카테고리", value: liveCategoryLabel(detail.category) },
                {
                  label: "상품 · 쿠폰",
                  value: `${detail.products.length}개 · ${detail.coupons.length}개`,
                },
              ].map((row) => (
                <div key={row.label} className="flex justify-between gap-3">
                  <dt className="text-neutral-500">{row.label}</dt>
                  <dd className="text-right font-medium text-neutral">{row.value}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={`${base}/${encodeURIComponent(liveId)}/edit`}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-secondary hover:underline"
            >
              <DashboardIcon name="edit" size={12} />
              라이브 정보 수정
            </Link>
          </section>
        </aside>
      </div>

      {/* 아래 고정 줄 */}
      <div className="sticky bottom-0 z-20 -mx-4 border-t border-line-soft bg-white/95 backdrop-blur sm:-mx-6 lg:-mx-8">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-3 text-xs">
            <Link
              href={base}
              className="inline-flex items-center gap-1.5 font-medium text-neutral-700 hover:text-secondary"
            >
              <DashboardIcon name="arrowLeft" size={14} />
              {passed ? "목록으로" : "나중에 테스트하기"}
            </Link>
            <span
              className={cn(
                "flex min-w-0 items-center gap-1.5",
                passed ? "text-secondary" : "text-amber-700"
              )}
            >
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  passed ? "bg-accent" : "animate-pulse bg-amber-500"
                )}
                aria-hidden="true"
              />
              <span className="truncate">
                {passed
                  ? "장비 테스트를 통과했어요. 라이브 생성을 완료해 주세요."
                  : "장비 테스트를 통과해야 라이브 생성이 완료돼요."}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => router.push(`${base}?done=${encodeURIComponent(liveId)}`)}
            disabled={!passed}
            className={cn(studioPrimaryButtonClass, "h-10 text-xs")}
          >
            <DashboardIcon name="checkCircle" size={14} />
            라이브 생성 완료
          </button>
        </div>
      </div>
    </div>
  );
}
