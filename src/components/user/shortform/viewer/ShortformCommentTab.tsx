"use client";

import { useEffect, useRef, useState } from "react";

import { loadShortformCommentsAction } from "@/actions/shortform/shortformActions";
import { cn } from "@/lib/cn";
import {
  SHORTFORM_COMMENT_MAX_LENGTH,
  type ShortformComment,
} from "@/service/shortform/viewer/shortformViewerPort";

import { timeAgo } from "../shortformUrl";

/** 이 화면에서 새로 더하고 지운 댓글 (뷰어가 숏폼별로 들고 있다) */
export type LocalComments = { added: ShortformComment[]; removed: string[] };

/**
 * 댓글 탭: 스크롤하면 10개씩 더 불러온다.
 * 비회원은 읽기만 하고, 입력·등록을 누르면 로그인 안내가 뜬다.
 * 진짜 숏폼(숫자 ID)은 서버에 저장하고, 가짜 숏폼의 댓글만 "저장 안 됨" 으로 표시한다.
 */
export function ShortformCommentTab({
  shortformId,
  isMember,
  preview,
  local,
  onAdd,
  onRemove,
  onRequireLogin,
}: {
  shortformId: string;
  isMember: boolean;
  preview: string | null;
  local: LocalComments;
  onAdd: (body: string) => void;
  onRemove: (commentId: string) => void;
  onRequireLogin: () => void;
}) {
  const [comments, setComments] = useState<ShortformComment[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  /** next 페이지를 불러온다 (이벤트·옵저버 콜백에서만 부른다) */
  const loadPage = (next: string | null) => {
    setLoading(true);
    setError(null);
    void loadShortformCommentsAction(shortformId, next, preview).then((result) => {
      setLoading(false);
      setNow(Date.now());
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setComments((list) => [...list, ...result.data.items]);
      setCursor(result.data.nextCursor);
      setDone(result.data.nextCursor === null);
    });
  };

  // 처음 10개 (탭은 숏폼마다 key 로 새로 그려진다)
  useEffect(() => {
    let cancelled = false;
    void loadShortformCommentsAction(shortformId, null, preview).then((result) => {
      if (cancelled) return;
      setLoading(false);
      setNow(Date.now());
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setComments(result.data.items);
      setCursor(result.data.nextCursor);
      setDone(result.data.nextCursor === null);
    });
    return () => {
      cancelled = true;
    };
  }, [shortformId, preview]);

  // 바닥에 닿으면 다음 10개
  const loadRef = useRef(loadPage);
  useEffect(() => {
    loadRef.current = loadPage;
  });
  useEffect(() => {
    const target = sentinel.current;
    if (!target || done || loading || error || !cursor) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        loadRef.current(cursor);
      },
      { root: scroller.current, rootMargin: "120px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [cursor, done, loading, error]);

  const visible = comments.filter((comment) => !local.removed.includes(comment.commentId));
  const trimmed = draft.trim();

  const submit = () => {
    if (!isMember) {
      onRequireLogin();
      return;
    }
    if (!trimmed) return;
    onAdd(trimmed.slice(0, SHORTFORM_COMMENT_MAX_LENGTH));
    setDraft("");
    setNow(Date.now());
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {local.added.some((item) => item.commentId.startsWith("local-")) ? (
          <p className="mb-3 rounded-lg bg-page px-3 py-2 text-[11px] text-secondary">
            예시 숏폼이라 새 댓글은 이 화면에만 보이고 저장되지 않아요.
          </p>
        ) : null}
        <ul className="flex flex-col gap-5">
          {[
            ...local.added,
            // 방금 저장한 댓글이 목록 응답에도 들어 있으면 한 번만 보인다
            ...visible.filter((item) => !local.added.some((a) => a.commentId === item.commentId)),
          ].map((comment) => {
            const temporary = comment.commentId.startsWith("local-");
            return (
              <li key={comment.commentId} className="flex gap-3">
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold",
                    comment.mine ? "bg-primary text-white" : "bg-surface text-neutral-700"
                  )}
                  aria-hidden="true"
                >
                  {comment.nickname.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-xs">
                    <span className="font-medium text-neutral">{comment.nickname}</span>
                    <span className="text-neutral-400">
                      {now === null ? "" : timeAgo(comment.createdAt, now)}
                    </span>
                    {temporary ? (
                      <span className="rounded bg-accent-soft px-1.5 py-px text-[10px] text-secondary">
                        저장 안 됨
                      </span>
                    ) : null}
                    {comment.mine ? (
                      <button
                        type="button"
                        onClick={() => onRemove(comment.commentId)}
                        className="ml-auto text-danger hover:underline"
                      >
                        삭제
                      </button>
                    ) : null}
                  </p>
                  <p className="mt-1 text-sm break-all text-neutral">{comment.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div ref={sentinel} role="status" className="py-6 text-center text-xs text-neutral-400">
          {error ? (
            <button
              type="button"
              onClick={() => loadPage(comments.length === 0 ? null : cursor)}
              className="rounded-full bg-surface px-3 py-1.5 text-neutral-700"
            >
              {error} 다시 시도
            </button>
          ) : loading ? (
            "불러오는 중…"
          ) : done ? (
            visible.length + local.added.length === 0 ? (
              "첫 댓글을 남겨 보세요."
            ) : (
              ""
            )
          ) : (
            "· · · 스크롤 시 더 불러오기"
          )}
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex shrink-0 items-center gap-2 border-t border-line-soft px-4 py-4"
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => {
            if (isMember) return;
            event.currentTarget.blur();
            onRequireLogin();
          }}
          maxLength={SHORTFORM_COMMENT_MAX_LENGTH}
          placeholder={`댓글을 입력하세요 (최대 ${SHORTFORM_COMMENT_MAX_LENGTH}자)`}
          aria-label="댓글 입력"
          className="h-11 min-w-0 flex-1 rounded-full bg-surface px-4 text-sm text-neutral outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-secondary-300"
        />
        <button
          type="submit"
          disabled={isMember && !trimmed}
          className="h-11 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-800 disabled:opacity-50"
        >
          등록
        </button>
      </form>
    </div>
  );
}
