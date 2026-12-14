"use client";

import { useId, useRef } from "react";

import {
  completeShopMediaUploadAction,
  requestShopMediaUploadAction,
} from "@/app/(seller)/seller/apply/actions";
import { ImageUploadBox } from "@/components/seller/common/ImageUploadBox";
import {
  studioCardClass,
  studioInputClass,
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
} from "@/components/seller/common/studioUi";
import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import type { MediaRule } from "@/lib/media/mediaTypes";
import type { NoticeDraft, NoticeDraftErrors } from "@/lib/seller/noticeRules";
import { NOTICE_CATEGORIES, NOTICE_LIMITS } from "@/service/shop/notice/shopNoticePort";

/** 디자인: JPG, PNG, WEBP (최대 10MB) */
const BANNER_RULE: MediaRule = { accept: ["image/jpeg", "image/png", "image/webp"], maxMb: 10 };

type NoticeEditorProps = {
  draft: NoticeDraft;
  errors: NoticeDraftErrors;
  editing: boolean;
  pending: boolean;
  onChange: <K extends keyof NoticeDraft>(key: K, value: NoticeDraft[K]) => void;
  onReset: () => void;
  onSaveDraft: () => void;
  onSubmit: () => void;
};

type ToolbarAction = {
  label: string;
  icon?: DashboardIconName;
  text?: string;
  textClass?: string;
  /** 선택한 글자 앞뒤에 붙일 것 */
  wrap?: [string, string];
  /** 줄 맨 앞에 붙일 것 */
  linePrefix?: string;
  insert?: string;
};

const TOOLBAR: (ToolbarAction | "divider")[] = [
  { label: "굵게", text: "B", textClass: "font-bold", wrap: ["**", "**"] },
  { label: "기울임", text: "I", textClass: "italic font-serif", wrap: ["*", "*"] },
  { label: "밑줄", text: "U", textClass: "underline", wrap: ["<u>", "</u>"] },
  "divider",
  { label: "글머리 목록", icon: "list", linePrefix: "- " },
  { label: "번호 목록", icon: "listOrdered", linePrefix: "1. " },
  { label: "링크", icon: "link", wrap: ["[", "](https://)"] },
  { label: "배너 이미지로 이동", icon: "image" },
  { label: "이모지", icon: "smile", insert: "🙂" },
];

/** 새 공지사항 작성 및 등록 / 수정 */
export function NoticeEditor({
  draft,
  errors,
  editing,
  pending,
  onChange,
  onReset,
  onSaveDraft,
  onSubmit,
}: NoticeEditorProps) {
  const uid = useId();
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const bannerId = `${uid}-banner`;

  const applyTool = (tool: ToolbarAction) => {
    const area = contentRef.current;
    if (!tool.wrap && !tool.linePrefix && !tool.insert) {
      document
        .getElementById(bannerId)
        ?.closest("label")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!area) return;
    const { selectionStart: start, selectionEnd: end, value } = area;
    let next = value;
    let caret = end;
    if (tool.wrap) {
      const [before, after] = tool.wrap;
      next = value.slice(0, start) + before + value.slice(start, end) + after + value.slice(end);
      caret = end + before.length + (start === end ? 0 : after.length);
    } else if (tool.linePrefix) {
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      next = value.slice(0, lineStart) + tool.linePrefix + value.slice(lineStart);
      caret = end + tool.linePrefix.length;
    } else if (tool.insert) {
      next = value.slice(0, start) + tool.insert + value.slice(end);
      caret = start + tool.insert.length;
    }
    onChange("noticeContent", next.slice(0, NOTICE_LIMITS.contentMax));
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(caret, caret);
    });
  };

  const ids = {
    category: `${uid}-category`,
    title: `${uid}-title`,
    content: `${uid}-content`,
    schedule: `${uid}-schedule`,
  };

  return (
    <section aria-labelledby={`${uid}-heading`} className={cn(studioCardClass, "p-5 sm:p-7")}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft pb-5">
        <div>
          <span className="inline-block rounded-md bg-tertiary/70 px-2 py-1 font-mono text-[10px] font-bold tracking-wide text-primary">
            EDITOR CONSOLE
          </span>
          <h2 id={`${uid}-heading`} className="mt-2 text-lg font-semibold text-neutral">
            {editing ? "공지사항 수정" : "새 공지사항 작성 및 등록"}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-tertiary/40 px-3 py-1 text-[11px] font-semibold text-primary">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          작성 상태: {editing ? "수정" : "신규"}
        </span>
      </div>

      <form
        noValidate
        className="mt-5 flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div role="radiogroup" aria-labelledby={`${ids.category}-label`}>
          <p id={`${ids.category}-label`} className="mb-2 text-xs font-semibold text-neutral">
            공지 분류 (Category)
            <span className="ml-0.5 text-danger" aria-hidden="true">
              *
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {NOTICE_CATEGORIES.map((category) => {
              const active = draft.noticeCategory === category.value;
              return (
                <button
                  key={category.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange("noticeCategory", category.value)}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-xs transition-colors",
                    active
                      ? "bg-primary font-semibold text-white"
                      : "bg-surface text-neutral-700 hover:bg-tertiary"
                  )}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor={ids.title} className="text-xs font-semibold text-neutral">
              공지 제목
              <span className="ml-0.5 text-danger" aria-hidden="true">
                *
              </span>
            </label>
            <span className="font-mono text-[10px] text-neutral-400">
              {draft.noticeTitle.length} / {NOTICE_LIMITS.titleMax}자
            </span>
          </div>
          <input
            id={ids.title}
            value={draft.noticeTitle}
            maxLength={NOTICE_LIMITS.titleMax}
            onChange={(event) => onChange("noticeTitle", event.target.value)}
            placeholder="[필독] 공지 제목을 입력해 주세요"
            aria-invalid={errors.noticeTitle ? true : undefined}
            aria-describedby={errors.noticeTitle ? `${ids.title}-error` : undefined}
            className={studioInputClass}
          />
          {errors.noticeTitle ? (
            <p id={`${ids.title}-error`} role="alert" className="mt-1 text-[11px] text-danger">
              {errors.noticeTitle}
            </p>
          ) : null}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor={ids.content} className="text-xs font-semibold text-neutral">
              공지 상세 본문
              <span className="ml-0.5 text-danger" aria-hidden="true">
                *
              </span>
            </label>
            <span className="text-[10px] text-neutral-400">Markdown & HTML 지원</span>
          </div>
          <div
            className={cn(
              "overflow-hidden rounded-lg border bg-white focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20",
              errors.noticeContent ? "border-danger" : "border-line-soft"
            )}
          >
            <div
              role="toolbar"
              aria-label="본문 꾸미기"
              className="flex flex-wrap items-center gap-0.5 border-b border-line-soft bg-page/60 px-2 py-1.5"
            >
              {TOOLBAR.map((tool, index) =>
                tool === "divider" ? (
                  <span
                    key={`divider-${index}`}
                    className="mx-1 h-4 w-px bg-line"
                    aria-hidden="true"
                  />
                ) : (
                  <button
                    key={tool.label}
                    type="button"
                    title={tool.label}
                    aria-label={tool.label}
                    onClick={() => applyTool(tool)}
                    className="grid size-8 place-items-center rounded-md text-neutral-700 hover:bg-surface"
                  >
                    {tool.icon ? (
                      <DashboardIcon name={tool.icon} size={15} />
                    ) : (
                      <span className={cn("text-[13px]", tool.textClass)}>{tool.text}</span>
                    )}
                  </button>
                )
              )}
            </div>
            <textarea
              ref={contentRef}
              id={ids.content}
              value={draft.noticeContent}
              maxLength={NOTICE_LIMITS.contentMax}
              onChange={(event) => onChange("noticeContent", event.target.value)}
              rows={8}
              placeholder="고객에게 알릴 내용을 입력해 주세요."
              aria-invalid={errors.noticeContent ? true : undefined}
              aria-describedby={errors.noticeContent ? `${ids.content}-error` : undefined}
              className="block max-h-[28rem] min-h-44 w-full resize-y px-4 py-3 text-sm leading-relaxed text-neutral outline-none placeholder:text-neutral-400"
            />
          </div>
          {errors.noticeContent ? (
            <p id={`${ids.content}-error`} role="alert" className="mt-1 text-[11px] text-danger">
              {errors.noticeContent}
            </p>
          ) : null}
        </div>

        <div>
          <p id={`${bannerId}-label`} className="mb-2 text-xs font-semibold text-neutral">
            배너 이미지 및 첨부 파일
          </p>
          <ImageUploadBox
            id={bannerId}
            value={draft.banner}
            onChange={(value) => onChange("banner", value)}
            purpose="SHOP_NOTICE_BANNER"
            rule={BANNER_RULE}
            requestUploadUrl={requestShopMediaUploadAction}
            completeUpload={completeShopMediaUploadAction}
            title="클릭하거나 배너 이미지를 이곳에 끌어다 놓으세요"
            guide="권장 규격: 1200 × 800px 이하, JPG, PNG, WEBP (최대 10MB)"
            className="[&_label]:min-h-40 [&_label]:bg-page/40"
          />
        </div>

        <fieldset className="rounded-xl border border-line-soft bg-page/50 px-4 py-4">
          <legend className="sr-only">게시 시점 설정</legend>
          <p aria-hidden="true" className="text-xs font-semibold text-neutral">
            게시 시점 설정
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
            <label className="inline-flex items-center gap-2 text-xs text-neutral">
              <input
                type="radio"
                name={`${uid}-publish`}
                checked={draft.publishMode === "NOW"}
                onChange={() => onChange("publishMode", "NOW")}
                className="size-4 accent-primary"
              />
              <span className="font-semibold">즉시 게시</span>
              <span className="text-neutral-400">(저장 즉시 플랫폼 전체 노출)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-neutral">
              <input
                type="radio"
                name={`${uid}-publish`}
                checked={draft.publishMode === "SCHEDULED"}
                onChange={() => onChange("publishMode", "SCHEDULED")}
                className="size-4 accent-primary"
              />
              <span className="font-semibold">예약 게시</span>
              <span className="text-neutral-400">(일시 지정)</span>
            </label>
          </div>
          {draft.publishMode === "SCHEDULED" ? (
            <div className="mt-3">
              <label htmlFor={ids.schedule} className="sr-only">
                예약 게시 일시
              </label>
              <input
                id={ids.schedule}
                type="datetime-local"
                value={draft.scheduledLocal}
                onChange={(event) => onChange("scheduledLocal", event.target.value)}
                aria-invalid={errors.scheduledLocal ? true : undefined}
                aria-describedby={errors.scheduledLocal ? `${ids.schedule}-error` : undefined}
                className={cn(studioInputClass, "h-10 max-w-xs text-xs")}
              />
              {errors.scheduledLocal ? (
                <p
                  id={`${ids.schedule}-error`}
                  role="alert"
                  className="mt-1 text-[11px] text-danger"
                >
                  {errors.scheduledLocal}
                </p>
              ) : null}
            </div>
          ) : null}
        </fieldset>

        <div className="flex flex-col-reverse gap-3 border-t border-line-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onReset}
            className={cn(studioOutlineButtonClass, "h-10")}
            disabled={pending}
          >
            {editing ? "수정 취소" : "초기화"}
          </button>
          <div className="grid grid-cols-[auto_1fr] gap-2 sm:flex">
            <button
              type="button"
              onClick={onSaveDraft}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-surface px-4 text-sm font-medium text-neutral hover:bg-tertiary"
              disabled={pending}
            >
              임시저장
            </button>
            <button
              type="submit"
              className={cn(studioPrimaryButtonClass, "h-10")}
              disabled={pending}
            >
              <DashboardIcon name="alert" size={15} />
              {pending
                ? "저장 중…"
                : editing
                  ? "수정 내용 저장"
                  : draft.publishMode === "SCHEDULED"
                    ? "공지 예약 등록"
                    : "공지 즉시 게시 및 배포"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
