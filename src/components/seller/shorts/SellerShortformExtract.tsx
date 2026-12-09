"use client";

import Link from "next/link";
import { useState } from "react";

import { sellerLiveDetailAction } from "@/app/(seller)/studio/[shopUuid]/lives/actions";
import type { EndedLive } from "@/app/(seller)/studio/[shopUuid]/shorts/shortformFormData";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioCardClass,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { useHlsVideo } from "@/components/user/live/player/useHlsVideo";
import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import { isCanceled, type LiveDetailBody } from "@/service/live/detail/liveDetailPort";
import { SELLER_SHORTFORM_FIELDS } from "@/service/shortform/seller/sellerShortformPort";
import type { ShortformCategory } from "@/service/shortform/viewer/shortformViewerPort";

import {
  SellerShortformFields,
  checkShortformInfo,
  emptyShortformInfo,
  type ShortformInfoDraft,
  type ShortformInfoErrors,
  type ShortformProductChoice,
} from "./SellerShortformFields";
import { formatDuration, parseDuration } from "./sellerShortformFormat";

type Clip = { key: number; start: string; end: string; info: ShortformInfoDraft };
type ClipErrors = { range?: string; info: ShortformInfoErrors };

const CLIP_COLORS = ["bg-primary", "bg-secondary", "bg-amber-500"];

/** 라이브 상품(옵션 줄) → 상품별 고르기 목록 */
function liveChoices(live: LiveDetailBody): ShortformProductChoice[] {
  const byProduct = new Map<string, ShortformProductChoice>();
  for (const item of live.products) {
    const choice = byProduct.get(item.productId) ?? {
      productId: item.productId,
      productName: item.productName,
      options: [],
    };
    if (item.optionName) {
      choice.options.push({ productOptionId: item.productOptionId, name: item.optionName });
    }
    byProduct.set(item.productId, choice);
  }
  return [...byProduct.values()];
}

function dateText(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * 라이브에서 숏폼 추출: ① 끝난 라이브 고르기 ② 구간(최대 3개) ③ 구간별 숏폼 정보 ④ 일괄 등록.
 * - 라이브 다시보기 영상은 라이브 상세(LIVE-19)의 replay 주소를 그대로 재생한다 (없으면 자리표시자).
 * - (임시) 클립 생성·숏폼 등록 API 가 없다 → 일괄 등록은 입력 확인 후 "만들어지지 않았어요" 안내만.
 * - 구간 길이 검사는 하지 않는다 (시작 < 끝, 영상 길이 안쪽인지만 본다).
 */
export function SellerShortformExtract({
  shopUuid,
  lives,
  categories,
}: {
  shopUuid: string;
  lives: EndedLive[];
  categories: ShortformCategory[];
}) {
  const [liveId, setLiveId] = useState("");
  const [live, setLive] = useState<LiveDetailBody | null>(null);
  const [loading, setLoading] = useState(false);
  const [clips, setClips] = useState<Clip[]>([]);
  const [tab, setTab] = useState(0);
  const [errors, setErrors] = useState<ClipErrors[]>([]);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [videoLength, setVideoLength] = useState<number | null>(null);
  const replayUrl = live?.replay?.videoUrl ?? null;
  const { videoRef } = useHlsVideo(replayUrl);
  const total = live?.replay?.durationSec ?? videoLength;
  const { clipMax } = SELLER_SHORTFORM_FIELDS;

  const chooseLive = async (id: string) => {
    setLiveId(id);
    setLive(null);
    setClips([]);
    setErrors([]);
    setTab(0);
    setVideoLength(null);
    setNotice(null);
    if (!id) return;
    setLoading(true);
    const result = await sellerLiveDetailAction(shopUuid, id);
    setLoading(false);
    if (!result.ok) {
      setNotice({ tone: "error", text: result.message });
      return;
    }
    if (isCanceled(result.data)) {
      setNotice({ tone: "error", text: "취소된 라이브는 고를 수 없어요." });
      return;
    }
    setLive(result.data);
    setClips([{ key: 1, start: "00:00", end: "", info: emptyShortformInfo() }]);
  };

  const addClip = () => {
    if (clips.length >= clipMax) return;
    const last = clips.at(-1);
    setClips((all) => [
      ...all,
      {
        key: (last?.key ?? 0) + 1,
        start: last?.end ?? "00:00",
        end: "",
        info: emptyShortformInfo(),
      },
    ]);
    setTab(clips.length);
  };

  const removeClip = (index: number) => {
    setClips((all) => all.filter((_, at) => at !== index));
    setErrors((all) => all.filter((_, at) => at !== index));
    setTab((current) => Math.max(0, Math.min(current, clips.length - 2)));
  };

  const patchClip = (index: number, patch: Partial<Clip>) =>
    setClips((all) => all.map((clip, at) => (at === index ? { ...clip, ...patch } : clip)));

  /** 지금 보는 위치를 시작/끝으로 */
  const markHere = (index: number, field: "start" | "end") => {
    const time = videoRef.current?.currentTime;
    if (time === undefined) return;
    patchClip(index, { [field]: formatDuration(time) });
  };

  const rangeError = (clip: Clip) => {
    const start = parseDuration(clip.start);
    const end = parseDuration(clip.end);
    if (start === null || end === null || !clip.end.trim()) return "시작·끝 시각을 입력해 주세요.";
    if (end <= start) return "끝 시각은 시작보다 뒤여야 해요.";
    if (total && end > total) return `끝 시각이 영상 길이(${formatDuration(total)})를 넘어요.`;
    return undefined;
  };

  const submit = () => {
    const next = clips.map((clip) => ({
      range: rangeError(clip),
      info: checkShortformInfo(clip.info, categories),
    }));
    setErrors(next);
    const firstBad = next.findIndex((item) => item.range || Object.keys(item.info).length > 0);
    if (firstBad >= 0) {
      setTab(firstBad);
      setNotice({ tone: "error", text: `구간 ${firstBad + 1}의 입력을 확인해 주세요.` });
      return;
    }
    setNotice({
      tone: "info",
      text: "클립 생성·숏폼 등록 API 연동 전이라 클립이 만들어지지 않았고 저장되지 않았어요.",
    });
  };

  const current = clips[tab];
  const choices = live ? liveChoices(live) : [];

  return (
    <div className="flex flex-col gap-6">
      <StudioPageHeading
        crumbs={["판매자 센터", "숏폼 관리", "라이브에서 추출"]}
        title="라이브에서 숏폼 추출"
        description="끝난 라이브 녹화 영상에서 구간을 골라 숏폼으로 등록합니다."
      />

      <StudioNoticeBar notice={notice} />

      {/* ① 라이브 선택 */}
      <section className={cn(studioCardClass, "p-6")}>
        <StepTitle step={1} title="종료된 라이브 선택" />
        <div className="relative mt-4 max-w-xl">
          <select
            value={liveId}
            onChange={(event) => void chooseLive(event.target.value)}
            aria-label="종료된 라이브"
            className={cn(studioInputClass, "appearance-none pr-9")}
          >
            <option value="">라이브를 선택하세요</option>
            {lives.map((item) => (
              <option key={item.liveId} value={item.liveId}>
                {item.title} · {dateText(item.endedAt ?? item.startedAt)}
              </option>
            ))}
          </select>
          <DashboardIcon
            name="chevronDown"
            size={16}
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-500"
          />
        </div>
        {lives.length === 0 ? (
          <p className="mt-2 text-xs text-neutral-500">종료된 라이브가 없어요.</p>
        ) : null}
        {loading ? <p className="mt-2 text-xs text-neutral-500">라이브를 불러오는 중…</p> : null}
      </section>

      {/* ② 구간 선택 */}
      <section className={cn(studioCardClass, "p-6", !live && "opacity-50")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StepTitle step={2} title={`구간 선택 (최대 ${clipMax}개)`} />
          <span className="text-xs text-neutral-500">구간당 30초~3분</span>
        </div>

        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-[#121417]">
            {replayUrl ? (
              <video
                ref={videoRef}
                controls
                muted
                playsInline
                onLoadedMetadata={(event) => {
                  const length = event.currentTarget.duration;
                  if (Number.isFinite(length)) setVideoLength(length);
                }}
                className="size-full object-contain"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1.5 text-sm text-white/55">
                <DashboardIcon name="video" size={24} />
                라이브 녹화 영상
                {live ? (
                  <span className="text-[11px] text-white/35">녹화 영상이 아직 없어요</span>
                ) : null}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {clips.map((clip, index) => (
              <div
                key={clip.key}
                className={cn(
                  "rounded-xl border p-3",
                  errors[index]?.range ? "border-danger/40" : "border-line-soft"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-neutral">
                    <span className={cn("size-2.5 rounded-full", CLIP_COLORS[index])} />
                    구간 {index + 1}
                  </span>
                  {clips.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeClip(index)}
                      aria-label={`구간 ${index + 1} 빼기`}
                      className="text-neutral-400 hover:text-neutral"
                    >
                      <DashboardIcon name="x" size={14} />
                    </button>
                  ) : null}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(["start", "end"] as const).map((field) => (
                    <div key={field} className="flex flex-col gap-1">
                      <input
                        value={clip[field]}
                        onChange={(event) => patchClip(index, { [field]: event.target.value })}
                        placeholder="00:00"
                        aria-label={`구간 ${index + 1} ${field === "start" ? "시작" : "끝"}`}
                        className={cn(studioInputClass, "h-9 font-mono text-xs")}
                      />
                      <button
                        type="button"
                        onClick={() => markHere(index, field)}
                        disabled={!replayUrl}
                        className="text-[11px] text-secondary hover:underline disabled:text-neutral-300 disabled:no-underline"
                      >
                        지금 위치를 {field === "start" ? "시작" : "끝"}으로
                      </button>
                    </div>
                  ))}
                </div>
                {errors[index]?.range ? (
                  <p className="mt-1.5 text-[11px] text-danger">{errors[index].range}</p>
                ) : null}
              </div>
            ))}
            <button
              type="button"
              onClick={addClip}
              disabled={!live || clips.length >= clipMax}
              className={cn(studioOutlineButtonClass, "w-full justify-center border-dashed")}
            >
              <DashboardIcon name="plus" size={14} />
              구간 추가 ({clips.length}/{clipMax})
            </button>
          </div>
        </div>

        {/* 타임라인 */}
        <div className="mt-5">
          <div className="relative h-8 rounded-lg bg-surface">
            {total
              ? clips.map((clip, index) => {
                  const start = parseDuration(clip.start);
                  const end = parseDuration(clip.end);
                  if (start === null || end === null || end <= start) return null;
                  const left = Math.min(100, (start / total) * 100);
                  const width = Math.max(0.6, Math.min(100 - left, ((end - start) / total) * 100));
                  return (
                    <span
                      key={clip.key}
                      title={`구간 ${index + 1}`}
                      className={cn("absolute inset-y-1 rounded-md opacity-80", CLIP_COLORS[index])}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  );
                })
              : null}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[11px] text-neutral-400">
            <span>00:00</span>
            <span>{total ? formatDuration(total) : "--:--"}</span>
          </div>
        </div>
      </section>

      {/* ③ 구간별 정보 */}
      <section className={cn(studioCardClass, "p-6", !live && "opacity-50")}>
        <StepTitle step={3} title="구간별 숏폼 정보" />
        <div role="tablist" aria-label="구간" className="mt-4 flex gap-2">
          {clips.map((clip, index) => {
            const bad =
              errors[index] && (errors[index].range || Object.keys(errors[index].info).length > 0);
            return (
              <button
                key={clip.key}
                type="button"
                role="tab"
                aria-selected={tab === index}
                onClick={() => setTab(index)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm",
                  tab === index
                    ? "border-primary bg-primary font-semibold text-white"
                    : "border-line bg-white text-neutral-700 hover:border-secondary",
                  bad && tab !== index && "border-danger/50 text-danger"
                )}
              >
                구간{index + 1}
              </button>
            );
          })}
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-neutral-700">
          <DashboardIcon name="info" size={14} className="mt-0.5 shrink-0" />
          직접 업로드와 같은 입력(제목·설명·해시태그·카테고리·연결 상품)을 사용해요. 연결 상품은 이
          라이브에 연결된 상품에서만 고를 수 있어요.
        </p>
        {current ? (
          <div className="mt-6">
            <SellerShortformFields
              key={current.key}
              idPrefix={`clip-${current.key}`}
              value={current.info}
              onChange={(patch) => patchClip(tab, { info: { ...current.info, ...patch } })}
              categories={categories}
              choices={choices}
              errors={errors[tab]?.info}
              productHint="(이 라이브 상품 1~5개)"
            />
          </div>
        ) : (
          <p className="mt-6 py-8 text-center text-sm text-neutral-500">
            라이브를 고르면 구간별로 입력할 수 있어요.
          </p>
        )}
      </section>

      <div className="flex justify-end gap-2">
        <Link href={studioHref(shopUuid, "/shorts")} className={studioOutlineButtonClass}>
          취소
        </Link>
        <button
          type="button"
          onClick={submit}
          disabled={!live || clips.length === 0}
          className={studioPrimaryButtonClass}
        >
          일괄 등록하기
        </button>
      </div>
    </div>
  );
}

function StepTitle({ step, title }: { step: number; title: string }) {
  return (
    <h2 className="flex items-center gap-2 text-base font-bold text-neutral">
      <span className="grid size-6 place-items-center rounded-full bg-primary text-xs text-white">
        {step}
      </span>
      {title}
    </h2>
  );
}
