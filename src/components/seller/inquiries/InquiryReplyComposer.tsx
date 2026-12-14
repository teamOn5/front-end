"use client";

import Image from "@/components/shared/media/AppImage";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import {
  completeInquiryMediaUploadAction,
  replyInquiryAction,
  requestInquiryMediaUploadAction,
} from "@/app/(seller)/studio/[shopUuid]/inquiries/actions";
import {
  studioOutlineButtonClass,
  studioPrimaryButtonClass,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { kstClock } from "@/components/seller/settings/settingsFormat";
import { cn } from "@/lib/cn";
import type { MediaRule } from "@/lib/media/mediaTypes";
import { useMediaUpload } from "@/lib/media/useMediaUpload";
import { useLocalDraft } from "@/lib/seller/useLocalDraft";
import {
  INQUIRY_REPLY_LIMITS,
  type InquiryAttachment,
  type InquiryDetail,
  type InquirySummary,
} from "@/service/inquiry/manage/inquiryManagePort";

const PHOTO_RULE: MediaRule = { accept: ["image/jpeg", "image/png", "image/webp"], maxMb: 10 };

type Template = { id: string; label: string; build: (detail: InquiryDetail) => string };

const TEMPLATES: Template[] = [
  {
    id: "size",
    label: "[사이즈 안내] 상세 실측 및 체형 핏 추천",
    build: (detail) =>
      `안녕하세요, ${detail.customerName} 고객님!\n모노 아카이브 고객지원팀입니다.\n\n문의주신 '${detail.product?.productName ?? "상품"}${detail.product?.optionLabel ? ` ${detail.product.optionLabel}` : ""}'의 경우, 평면 기준 허리 단면 실측은 41.5cm이며 후면 히든 밴딩 구조가 적용되어 최대 45cm까지 편안하게 늘어납니다. 평소 31-32인치를 착용하신다면 L 사이즈를 선택하시면 자연스럽고 여유 있는 와이드 실루엣으로 착용 가능하십니다.\n\n감사합니다.`,
  },
  {
    id: "delivery",
    label: "[배송 안내] 출고 일정 및 마감 시각",
    build: (detail) =>
      `안녕하세요, ${detail.customerName} 고객님!\n오늘 오후 2시 이전 결제 완료 건은 당일 출고되며, 이후 결제 건은 다음 영업일에 순차 출고됩니다. 출고 후 1~2일 내 받아보실 수 있습니다.\n\n감사합니다.`,
  },
  {
    id: "exchange",
    label: "[교환/반품] 회수 및 맞교환 절차",
    build: (detail) =>
      `안녕하세요, ${detail.customerName} 고객님!\n교환 접수가 완료되었습니다. 1~2 영업일 내 택배 기사님이 방문 수거 예정이며, 수거 확인 후 교환 상품을 바로 출고해 드리겠습니다.\n\n감사합니다.`,
  },
  {
    id: "coupon",
    label: "[쿠폰 안내] 적용 조건 및 사용 방법",
    build: (detail) =>
      `안녕하세요, ${detail.customerName} 고객님!\n스토어 쿠폰은 쿠폰별 최소 주문 금액 이상 단일 주문 건에만 적용됩니다. 주문서의 '쿠폰 적용' 버튼에서 사용 가능한 쿠폰을 확인해 주세요.\n\n감사합니다.`,
  },
];

type InquiryReplyComposerProps = {
  shopUuid: string;
  detail: InquiryDetail;
  sellerName: string;
  onReplied: (detail: InquiryDetail, summary: InquirySummary | null) => void;
  onMessage: (tone: "success" | "error" | "info", text: string) => void;
};

type StoredReply = { content: string; attachments: InquiryAttachment[]; savedAt: string };

/** 답변 작성 (템플릿, 사진 첨부 = 공통 미디어 업로드, 브라우저 자동 임시저장) */
export function InquiryReplyComposer({
  shopUuid,
  detail,
  sellerName,
  onReplied,
  onMessage,
}: InquiryReplyComposerProps) {
  const uid = useId();
  const [content, setContent] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [attachments, setAttachments] = useState<InquiryAttachment[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [notify, setNotify] = useState(true);
  const [autoSavedAt, setAutoSavedAt] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const timerRef = useRef<number | null>(null);
  /** 화면을 떠날 때 정리할 미리보기 주소 */
  const previewUrlsRef = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const stored = useLocalDraft<StoredReply>(
    `livepick:inquiry-reply:${shopUuid}:${detail.inquiryId}`
  );
  const photo = useMediaUpload({
    purpose: "INQUIRY_REPLY_IMAGE",
    rule: PHOTO_RULE,
    requestUploadUrl: (request) => requestInquiryMediaUploadAction(shopUuid, request),
    completeUpload: (uploadId) => completeInquiryMediaUploadAction(shopUuid, uploadId),
  });

  // 화면을 떠나면 예약된 자동 저장·미리보기 주소를 정리한다
  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  /** 입력이 멈추고 0.8초 뒤 브라우저에 자동 임시저장 */
  const scheduleAutoSave = (nextContent: string, nextAttachments: InquiryAttachment[]) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const savedAt = new Date().toISOString();
      if (stored.save({ content: nextContent, attachments: nextAttachments, savedAt }))
        setAutoSavedAt(savedAt);
    }, 800);
  };

  const updateContent = (value: string) => {
    const next = value.slice(0, INQUIRY_REPLY_LIMITS.contentMax);
    setContent(next);
    scheduleAutoSave(next, attachments);
  };

  const applyTemplate = (id: string) => {
    setTemplateId(id);
    const template = TEMPLATES.find((item) => item.id === id);
    if (!template) return;
    if (content.trim() && !window.confirm("작성 중인 답변을 템플릿 내용으로 바꿀까요?")) return;
    updateContent(template.build(detail));
  };

  const loadPrevious = () => {
    if (!detail.previousReply) {
      onMessage("info", "불러올 이전 답변이 없어요.");
      return;
    }
    if (content.trim() && !window.confirm("작성 중인 답변을 이전 답변으로 바꿀까요?")) return;
    updateContent(detail.previousReply);
  };

  const restore = () => {
    if (!stored.saved) return;
    setContent(stored.saved.content);
    setAttachments(stored.saved.attachments);
    onMessage("info", "임시저장한 답변을 불러왔어요.");
  };

  const saveNow = () => {
    const savedAt = new Date().toISOString();
    const ok = stored.save({ content, attachments, savedAt });
    if (ok) setAutoSavedAt(savedAt);
    onMessage(
      ok ? "success" : "error",
      ok ? "이 브라우저에 임시저장했어요." : "임시저장하지 못했어요."
    );
  };

  const pickPhoto = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    if (attachments.length >= INQUIRY_REPLY_LIMITS.attachmentMax) {
      onMessage("error", `사진은 ${INQUIRY_REPLY_LIMITS.attachmentMax}장까지 첨부할 수 있어요.`);
      return;
    }
    const result = await photo.upload(file);
    if (result.status !== "done") {
      if (result.status === "error") onMessage("error", result.message);
      return;
    }
    const added: InquiryAttachment = {
      mediaId: result.media.mediaId,
      url: result.media.fileUrl,
      fileName: file.name,
    };
    const next = [...attachments, added];
    setAttachments(next);
    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.push(previewUrl);
    setPreviews((prev) => ({ ...prev, [added.mediaId]: previewUrl }));
    scheduleAutoSave(content, next);
  };

  const removePhoto = (mediaId: string) => {
    const next = attachments.filter((item) => item.mediaId !== mediaId);
    setAttachments(next);
    scheduleAutoSave(content, next);
  };

  const submit = () => {
    if (!content.trim()) {
      onMessage("error", "답변 내용을 입력해 주세요.");
      return;
    }
    startTransition(async () => {
      const result = await replyInquiryAction(shopUuid, detail.inquiryId, {
        content,
        attachments,
        notifyCustomer: notify,
      });
      if (!result.ok) {
        onMessage("error", result.message);
        return;
      }
      if (timerRef.current) window.clearTimeout(timerRef.current);
      stored.clear();
      onReplied(result.data.detail, result.data.summary);
      onMessage(
        "success",
        notify
          ? `${detail.customerName} 님께 답변을 등록하고 푸시 알림을 보냈어요.`
          : `${detail.customerName} 님 문의에 답변을 등록했어요.`
      );
    });
  };

  const ids = { template: `${uid}-template`, content: `${uid}-content`, photo: `${uid}-photo` };

  return (
    <div className="border-t border-line-soft pt-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-neutral">
          답변 작성
          <span className="ml-2 text-[11px] font-normal text-neutral-500">
            · 담당자: {sellerName} 님 작성 중
          </span>
        </p>
        <div className="flex min-w-0 items-center gap-2">
          <label htmlFor={ids.template} className="shrink-0 text-[11px] text-neutral-500">
            템플릿:
          </label>
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <select
              id={ids.template}
              value={templateId}
              onChange={(event) => applyTemplate(event.target.value)}
              className="h-9 w-full appearance-none truncate rounded-lg border border-line bg-white pr-8 pl-3 text-xs text-neutral outline-none focus:border-secondary"
            >
              <option value="">템플릿 선택</option>
              {TEMPLATES.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.label}
                </option>
              ))}
            </select>
            <DashboardIcon
              name="chevronDown"
              size={14}
              className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-neutral-500"
            />
          </div>
        </div>
      </div>

      {stored.saved && !content && attachments.length === 0 ? (
        <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-page px-3 py-2 text-[11px] text-neutral-500">
          임시저장한 답변이 있어요 ({kstClock(stored.saved.savedAt)}).
          <button
            type="button"
            onClick={restore}
            className="font-semibold text-secondary underline"
          >
            불러오기
          </button>
        </p>
      ) : null}

      <div className="mt-3 overflow-hidden rounded-xl border border-line-soft focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20">
        <div className="flex items-center justify-between gap-2 border-b border-line-soft bg-page/60 px-3.5 py-2 text-[11px] text-neutral-500">
          <label htmlFor={ids.content} className="flex items-center gap-1.5">
            <DashboardIcon name="edit" size={13} />
            답변 내용 (고객에게 발송됩니다)
          </label>
          <span className="font-mono text-[10px]">
            {content.length} / {INQUIRY_REPLY_LIMITS.contentMax}자
          </span>
        </div>
        <textarea
          id={ids.content}
          value={content}
          onChange={(event) => updateContent(event.target.value)}
          rows={7}
          placeholder="고객에게 보낼 답변을 입력하거나 템플릿을 골라 주세요."
          className="block max-h-[24rem] min-h-40 w-full resize-y px-4 py-3 text-[13px] leading-relaxed text-neutral outline-none placeholder:text-neutral-400"
        />
        {attachments.length > 0 ? (
          <ul
            className="flex flex-wrap gap-2 border-t border-line-soft px-3.5 py-3"
            aria-label="첨부한 사진"
          >
            {attachments.map((item) => {
              const src = previews[item.mediaId] ?? item.url;
              return (
                <li
                  key={item.mediaId}
                  className="relative size-16 overflow-hidden rounded-lg border border-line-soft bg-surface"
                >
                  {src ? (
                    <Image
                      src={src}
                      alt={item.fileName}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="grid size-full place-items-center px-1 text-center text-[9px] text-neutral-500">
                      {item.fileName}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(item.mediaId)}
                    aria-label={`${item.fileName} 첨부 삭제`}
                    className="absolute top-0.5 right-0.5 grid size-5 place-items-center rounded-full bg-neutral/70 text-white"
                  >
                    <DashboardIcon name="x" size={11} />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        <label className="inline-flex items-center gap-2 font-semibold text-neutral">
          <input
            type="checkbox"
            checked={notify}
            onChange={(event) => setNotify(event.target.checked)}
            className="size-4 accent-primary"
          />
          답변 등록 시 고객에게 푸시 알림 즉시 발송
        </label>
        <label
          htmlFor={ids.photo}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 text-neutral-700 hover:text-secondary",
            photo.state.status === "uploading" && "cursor-wait opacity-60"
          )}
        >
          <DashboardIcon name="image" size={14} />
          {photo.state.status === "uploading"
            ? "올리는 중…"
            : `사진 첨부 (${attachments.length}/${INQUIRY_REPLY_LIMITS.attachmentMax})`}
          <input
            ref={fileRef}
            id={ids.photo}
            type="file"
            accept={PHOTO_RULE.accept.join(",")}
            className="sr-only"
            disabled={photo.state.status === "uploading"}
            onChange={(event) => void pickPhoto(event.target.files?.[0])}
          />
        </label>
        <button
          type="button"
          onClick={loadPrevious}
          className="inline-flex items-center gap-1.5 text-neutral-700 hover:text-secondary"
        >
          <DashboardIcon name="history" size={14} />
          이전 답변 불러오기
        </button>
      </div>
      <p
        className="mt-2 flex min-h-4 items-center gap-1.5 text-[11px] text-secondary"
        aria-live="polite"
      >
        {autoSavedAt ? (
          <>
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            자동 임시저장 완료 ({kstClock(autoSavedAt)})
          </>
        ) : null}
      </p>

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={saveNow}
          className={cn(studioOutlineButtonClass, "h-11")}
          disabled={pending}
        >
          임시저장
        </button>
        <button
          type="button"
          onClick={submit}
          className={cn(studioPrimaryButtonClass, "h-11")}
          disabled={pending}
        >
          <DashboardIcon name="alert" size={15} />
          {pending ? "등록 중…" : "답변 등록 및 완료"}
        </button>
      </div>
    </div>
  );
}
