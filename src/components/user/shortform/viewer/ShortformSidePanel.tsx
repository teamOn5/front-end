"use client";

import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/count";
import type { ShortformDetail } from "@/service/shortform/viewer/shortformViewerPort";

import { ShortformIcon } from "../ShortformIcon";
import { ShortformCommentTab, type LocalComments } from "./ShortformCommentTab";
import { ShortformProductTab } from "./ShortformProductTab";

export type PanelTab = "product" | "comment";

/**
 * 오른쪽 패널 (라이브 상세의 탭 영역과 같은 모양): 연관 상품 / 댓글.
 * 지금 보고 있는 숏폼의 내용을 보여 주고, 숏폼이 바뀌면 key 로 새로 불러온다.
 */
export function ShortformSidePanel({
  short,
  tab,
  onTab,
  onClose,
  isMember,
  preview,
  local,
  onAddComment,
  onRemoveComment,
  onRequireLogin,
  className,
}: {
  short: ShortformDetail;
  tab: PanelTab;
  onTab: (tab: PanelTab) => void;
  onClose: () => void;
  isMember: boolean;
  preview: string | null;
  local: LocalComments;
  onAddComment: (body: string) => void;
  onRemoveComment: (commentId: string) => void;
  onRequireLogin: () => void;
  className?: string;
}) {
  const tabs: { id: PanelTab; label: string; count: number }[] = [
    { id: "product", label: "연관 상품", count: short.productCount },
    { id: "comment", label: "댓글", count: short.commentCount },
  ];

  return (
    <section
      aria-label="숏폼 연관 상품과 댓글"
      data-shortform-panel
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_12px_32px_-20px_rgba(19,56,38,0.35)]",
        className
      )}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-line-soft p-3">
        <div
          role="tablist"
          aria-label="숏폼 탭"
          className="grid flex-1 grid-cols-2 gap-1 rounded-2xl bg-surface p-1.5"
        >
          {tabs.map((item) => {
            const active = item.id === tab;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`shortform-tab-${item.id}`}
                aria-selected={active}
                aria-controls={`shortform-panel-${item.id}`}
                onClick={() => onTab(item.id)}
                className={cn(
                  "flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-medium transition-colors",
                  active ? "bg-primary text-white shadow-sm" : "text-neutral-700 hover:bg-white/70"
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 font-mono text-[11px]",
                    active ? "bg-accent-soft text-primary" : "bg-white text-neutral-500"
                  )}
                >
                  {formatCount(item.count)}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="패널 닫기"
          className="grid size-9 shrink-0 place-items-center rounded-full text-neutral-500 hover:bg-page hover:text-primary"
        >
          <ShortformIcon name="close" size={18} />
        </button>
      </div>
      <div
        role="tabpanel"
        id={`shortform-panel-${tab}`}
        aria-labelledby={`shortform-tab-${tab}`}
        className="flex min-h-0 flex-1 flex-col"
      >
        {tab === "product" ? (
          <ShortformProductTab
            key={short.shortformId}
            shortformId={short.shortformId}
            isMember={isMember}
            onRequireLogin={onRequireLogin}
          />
        ) : (
          <ShortformCommentTab
            key={short.shortformId}
            shortformId={short.shortformId}
            isMember={isMember}
            preview={preview}
            local={local}
            onAdd={onAddComment}
            onRemove={onRemoveComment}
            onRequireLogin={onRequireLogin}
          />
        )}
      </div>
    </section>
  );
}
