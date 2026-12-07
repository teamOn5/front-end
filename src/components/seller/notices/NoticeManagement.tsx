"use client";

import { useState, useTransition } from "react";

import {
  deleteNoticeAction,
  saveNoticeAction,
  toggleNoticeVisibleAction,
} from "@/app/(seller)/studio/[shopUuid]/notices/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  studioCardClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { kstDateTime } from "@/components/seller/settings/settingsFormat";
import { Modal } from "@/components/shared/ui/Modal";
import { cn } from "@/lib/cn";
import {
  noticeExposure,
  validateNoticeDraft,
  type NoticeDraft,
  type NoticeDraftErrors,
} from "@/lib/seller/noticeRules";
import { useLocalDraft } from "@/lib/seller/useLocalDraft";
import { noticeCategoryShort, type ShopNotice } from "@/service/shop/notice/shopNoticePort";

import { NoticeEditor } from "./NoticeEditor";
import { NoticeListPanel } from "./NoticeListPanel";

type NoticeManagementProps = {
  shopUuid: string;
  initialNotices: ShopNotice[];
  now: number;
};

type LocalNoticeDraft = { id: string; savedAt: number; draft: NoticeDraft };

const MAX_LOCAL_DRAFTS = 10;

function emptyDraft(): NoticeDraft {
  return {
    noticeCategory: "DELIVERY",
    noticeTitle: "",
    noticeContent: "",
    banner: null,
    publishMode: "NOW",
    scheduledLocal: "",
  };
}

/** ISO → datetime-local 값 (브라우저 시간대) */
function toLocalInput(iso: string) {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toDraft(notice: ShopNotice, now: number): NoticeDraft {
  const scheduled = notice.scheduledAt && Date.parse(notice.scheduledAt) > now;
  return {
    noticeCategory: notice.noticeCategory,
    noticeTitle: notice.noticeTitle,
    noticeContent: notice.noticeContent,
    banner: notice.bannerMediaId ? { mediaId: notice.bannerMediaId, url: notice.bannerUrl } : null,
    publishMode: scheduled ? "SCHEDULED" : "NOW",
    scheduledLocal: scheduled && notice.scheduledAt ? toLocalInput(notice.scheduledAt) : "",
  };
}

/** 스토어 공지사항 등록 및 관리 (오너·직원 공통) */
export function NoticeManagement({
  shopUuid,
  initialNotices,
  now: initialNow,
}: NoticeManagementProps) {
  const [notices, setNotices] = useState(initialNotices);
  const [now, setNow] = useState(initialNow);
  const [draft, setDraft] = useState<NoticeDraft>(emptyDraft);
  const [errors, setErrors] = useState<NoticeDraftErrors>({});
  const [editing, setEditing] = useState<ShopNotice | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [busyUuid, setBusyUuid] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [pending, startSave] = useTransition();
  const [, startRow] = useTransition();
  const localDrafts = useLocalDraft<LocalNoticeDraft[]>(`livepick:notice-drafts:${shopUuid}`);
  const savedDrafts = localDrafts.saved ?? [];

  const visibleCount = notices.filter((item) => noticeExposure(item, now) === "VISIBLE").length;

  const change = <K extends keyof NoticeDraft>(key: K, value: NoticeDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const startNew = (next: NoticeDraft = emptyDraft(), target: ShopNotice | null = null) => {
    setDraft(next);
    setEditing(target);
    setErrors({});
    setEditorKey((key) => key + 1);
  };

  const refresh = (list: ShopNotice[]) => {
    setNotices(list);
    setNow(Date.now());
  };

  const submit = () => {
    const clock = Date.now();
    const found = validateNoticeDraft(draft, clock);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice({ tone: "error", text: "입력값을 확인해 주세요." });
      return;
    }
    startSave(async () => {
      const result = await saveNoticeAction(shopUuid, {
        draft,
        noticeUuid: editing?.noticeUuid ?? null,
        previousBannerMediaId: editing?.bannerMediaId ?? null,
        isPinned: editing?.isPinned ?? false,
        scheduledAt:
          draft.publishMode === "SCHEDULED" ? new Date(draft.scheduledLocal).toISOString() : null,
      });
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      refresh(result.data.notices);
      setNotice({
        tone: "success",
        text: editing
          ? "공지를 수정했어요."
          : draft.publishMode === "SCHEDULED"
            ? `공지를 예약했어요. ${kstDateTime(result.data.saved.scheduledAt ?? "")}에 게시돼요.`
            : "공지를 게시했어요. 스토어 홈과 상품 상세에 바로 보여요.",
      });
      startNew();
    });
  };

  const saveLocal = () => {
    if (!draft.noticeTitle.trim() && !draft.noticeContent.trim()) {
      setNotice({ tone: "error", text: "제목이나 본문을 입력한 뒤 임시저장해 주세요." });
      return;
    }
    const entry: LocalNoticeDraft = { id: `draft-${Date.now()}`, savedAt: Date.now(), draft };
    const ok = localDrafts.save([entry, ...savedDrafts].slice(0, MAX_LOCAL_DRAFTS));
    setNotice(
      ok
        ? {
            tone: "success",
            text: "이 브라우저에 임시저장했어요. 위 '임시저장 목록'에서 다시 불러올 수 있어요.",
          }
        : { tone: "error", text: "임시저장하지 못했어요." }
    );
  };

  const loadLocal = (entry: LocalNoticeDraft) => {
    startNew(entry.draft);
    setDraftsOpen(false);
    setNotice({ tone: "info", text: "임시저장한 공지를 불러왔어요." });
  };

  const removeLocal = (id: string) => {
    const next = savedDrafts.filter((entry) => entry.id !== id);
    if (next.length === 0) localDrafts.clear();
    else localDrafts.save(next);
  };

  const toggle = (target: ShopNotice, visible: boolean) => {
    setBusyUuid(target.noticeUuid);
    startRow(async () => {
      const result = await toggleNoticeVisibleAction(shopUuid, target, visible);
      setBusyUuid(null);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      refresh(result.data);
      setNotice({
        tone: "success",
        text: visible ? "공지를 다시 노출해요." : "공지 노출을 내렸어요.",
      });
    });
  };

  const remove = (target: ShopNotice) => {
    if (!window.confirm(`'${target.noticeTitle}' 공지를 삭제할까요?\n삭제하면 되돌릴 수 없어요.`))
      return;
    setBusyUuid(target.noticeUuid);
    startRow(async () => {
      const result = await deleteNoticeAction(shopUuid, target.noticeUuid);
      setBusyUuid(null);
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      refresh(result.data);
      if (editing?.noticeUuid === target.noticeUuid) startNew();
      setNotice({ tone: "success", text: "공지를 삭제했어요." });
    });
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <StudioPageHeading
        crumbs={["고객 소통", "스토어 알림", "스토어 공지 관리"]}
        title="스토어 공지사항 등록 및 관리"
        description="쇼핑몰 홈 상단 띠배너, 상품 상세페이지 및 라이브 팝업에 노출되는 공지사항을 작성하고 게시 상태를 제어합니다."
        actions={
          <>
            <div className="relative">
              <button
                type="button"
                onClick={() => setDraftsOpen((open) => !open)}
                aria-expanded={draftsOpen}
                aria-controls="notice-local-drafts"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-xs font-medium text-neutral hover:border-secondary"
              >
                <DashboardIcon name="download" size={15} />
                임시저장 목록
                <span className="grid min-w-5 place-items-center rounded-full bg-surface px-1.5 text-[10px] font-bold">
                  {savedDrafts.length}
                </span>
              </button>
              {draftsOpen ? (
                <div
                  id="notice-local-drafts"
                  className="absolute right-0 z-20 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-line bg-white p-2 shadow-lg"
                >
                  {savedDrafts.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-neutral-500">
                      임시저장한 공지가 없어요.
                    </p>
                  ) : (
                    <ul className="flex flex-col">
                      {savedDrafts.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-page"
                        >
                          <button
                            type="button"
                            onClick={() => loadLocal(entry)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="truncate text-xs font-semibold text-neutral">
                              {entry.draft.noticeTitle || "(제목 없음)"}
                            </p>
                            <p className="text-[10px] text-neutral-400">
                              {noticeCategoryShort(entry.draft.noticeCategory)} ·{" "}
                              {kstDateTime(new Date(entry.savedAt).toISOString())}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLocal(entry.id)}
                            aria-label="임시저장 삭제"
                            className="grid size-7 place-items-center rounded-md text-neutral-400 hover:text-danger"
                          >
                            <DashboardIcon name="x" size={13} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-secondary/40 bg-tertiary/40 px-3.5 text-xs font-medium text-primary hover:bg-tertiary"
            >
              <DashboardIcon name="eye" size={15} />
              공지사항 미리보기
              <DashboardIcon name="externalLink" size={13} />
            </button>
          </>
        }
      />

      <div className={cn(studioCardClass, "flex items-center justify-between gap-4 p-5 sm:w-80")}>
        <div>
          <p className="text-xs text-neutral-500">전체 등록 공지</p>
          <p className="mt-1.5 flex items-baseline gap-1">
            <span className="font-mono text-3xl font-bold text-neutral">{notices.length}</span>
            <span className="text-xs text-neutral-500">건</span>
          </p>
          <p className="mt-2 flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 text-secondary">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              노출 중 <b>{visibleCount}</b>건
            </span>
            <span className="h-3 w-px bg-line" aria-hidden="true" />
            <span className="text-neutral-500">
              종료 <b className="text-neutral-700">{notices.length - visibleCount}</b>건
            </span>
          </p>
        </div>
        <span className="grid size-12 place-items-center rounded-xl border border-line-soft bg-page text-neutral-700">
          <DashboardIcon name="fileText" size={20} />
        </span>
      </div>

      <StudioNoticeBar notice={notice} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] sm:gap-6">
        <NoticeEditor
          key={editorKey}
          draft={draft}
          errors={errors}
          editing={editing !== null}
          pending={pending}
          onChange={change}
          onReset={() => startNew()}
          onSaveDraft={saveLocal}
          onSubmit={submit}
        />
        <NoticeListPanel
          notices={notices}
          now={now}
          editingUuid={editing?.noticeUuid ?? null}
          busyUuid={busyUuid}
          onEdit={(target) => {
            startNew(toDraft(target, Date.now()), target);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onDelete={remove}
          onToggle={toggle}
        />
      </div>

      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title="공지사항 미리보기">
        <article className="flex flex-col gap-3">
          <p className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded bg-surface px-1.5 py-0.5 text-neutral-700">
              {noticeCategoryShort(draft.noticeCategory)}
            </span>
            <span className="text-neutral-400">
              {draft.publishMode === "SCHEDULED" && draft.scheduledLocal
                ? `예약 게시 · ${draft.scheduledLocal.replace("T", " ")}`
                : "즉시 게시"}
            </span>
          </p>
          <h3 className="text-lg font-semibold text-neutral">
            {draft.noticeTitle.trim() || "(제목을 입력해 주세요)"}
          </h3>
          {draft.banner ? (
            <p className="rounded-lg bg-page px-3 py-6 text-center text-xs text-neutral-500">
              배너 이미지가 공지 상단에 표시돼요.
            </p>
          ) : null}
          <p className="max-h-80 overflow-y-auto text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
            {draft.noticeContent.trim() || "(본문을 입력해 주세요)"}
          </p>
        </article>
      </Modal>
    </div>
  );
}
