import {
  NOTICE_CATEGORIES,
  NOTICE_LIMITS,
  type NoticeCategory,
} from "@/service/shop/notice/shopNoticePort";

/** 화면 입력값 */
export type NoticeDraft = {
  noticeCategory: NoticeCategory;
  noticeTitle: string;
  noticeContent: string;
  banner: { mediaId: string; url: string | null } | null;
  publishMode: "NOW" | "SCHEDULED";
  /** datetime-local 값 (예: 2026-12-12T10:00) */
  scheduledLocal: string;
};

export type NoticeDraftErrors = Partial<
  Record<"noticeTitle" | "noticeContent" | "noticeCategory" | "scheduledLocal", string>
>;

/** 입력값 확인. now 는 예약 시각 비교용 (ms) */
export function validateNoticeDraft(draft: NoticeDraft, now: number): NoticeDraftErrors {
  const errors: NoticeDraftErrors = {};
  if (!NOTICE_CATEGORIES.some((item) => item.value === draft.noticeCategory))
    errors.noticeCategory = "공지 분류를 골라 주세요.";

  const title = draft.noticeTitle.trim();
  if (!title) errors.noticeTitle = "공지 제목을 입력해 주세요.";
  else if (title.length > NOTICE_LIMITS.titleMax)
    errors.noticeTitle = `공지 제목은 ${NOTICE_LIMITS.titleMax}자 이하로 입력해 주세요.`;

  const content = draft.noticeContent.trim();
  if (!content) errors.noticeContent = "공지 본문을 입력해 주세요.";
  else if (content.length > NOTICE_LIMITS.contentMax)
    errors.noticeContent = `공지 본문은 ${NOTICE_LIMITS.contentMax.toLocaleString("ko-KR")}자 이하로 입력해 주세요.`;

  if (draft.publishMode === "SCHEDULED") {
    const time = Date.parse(draft.scheduledLocal);
    if (!draft.scheduledLocal || Number.isNaN(time))
      errors.scheduledLocal = "예약 게시 일시를 골라 주세요.";
    else if (time <= now) errors.scheduledLocal = "예약 게시 일시는 지금 이후여야 해요.";
  }
  return errors;
}

/** 지금 노출 상태 (예약 시각이 지나면 노출 중으로 본다) */
export type NoticeExposure = "VISIBLE" | "SCHEDULED" | "ENDED";

export function noticeExposure(
  notice: { isVisible: boolean; scheduledAt: string | null },
  now: number
): NoticeExposure {
  if (!notice.isVisible) return "ENDED";
  if (notice.scheduledAt && Date.parse(notice.scheduledAt) > now) return "SCHEDULED";
  return "VISIBLE";
}
