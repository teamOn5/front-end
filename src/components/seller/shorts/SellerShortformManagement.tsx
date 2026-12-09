"use client";

import Link from "next/link";
import { useState } from "react";

import {
  hideShortformAction,
  publishShortformAction,
} from "@/app/(seller)/studio/[shopUuid]/shorts/actions";
import {
  StudioNoticeBar,
  StudioPageHeading,
  StudioPagination,
  studioCardClass,
  studioPrimaryButtonClass,
  type StudioNotice,
} from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Modal } from "@/components/shared/ui/Modal";
import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import { formatManCount } from "@/lib/count";
import {
  SELLER_SHORTFORM_STATUS_LABEL,
  type SellerShortform,
  type SellerShortformStatus,
} from "@/service/shortform/seller/sellerShortformPort";

import { formatDuration } from "./sellerShortformFormat";
import { SellerShortformStatusPill } from "./SellerShortformStatusPill";

const PAGE_SIZE = 10;
const TABS: (SellerShortformStatus | "all")[] = ["all", "published", "hidden", "uploaded"];

/** 실제 shortform-service 의 Long id 인지 (가짜 목록은 화면에서만 바뀐다) */
const isBackendId = (shortformId: string) => /^\d+$/.test(shortformId);

/**
 * 숏폼 관리: 상태 탭(전체·공개·숨김·업로드됨) + 표 + 숨김/공개·수정·삭제.
 * - 공개·숨김: 실제 API (숫자 ID). 가짜 목록이면 화면에서만 바뀐다고 안내한다.
 * - (임시) 삭제 API 가 없어 확인 후 "연동 전" 안내만 한다 (목록에서 지우지 않는다).
 */
export function SellerShortformManagement({
  shopUuid,
  initial,
}: {
  shopUuid: string;
  initial: SellerShortform[];
}) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<SellerShortformStatus | "all">("all");
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<StudioNotice>(null);
  const [deleting, setDeleting] = useState<SellerShortform | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const count = (status: SellerShortformStatus | "all") =>
    status === "all" ? items.length : items.filter((item) => item.status === status).length;
  const filtered = tab === "all" ? items : items.filter((item) => item.status === tab);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const base = studioHref(shopUuid, "/shorts");

  const toggle = async (item: SellerShortform) => {
    const next: SellerShortformStatus = item.status === "published" ? "hidden" : "published";
    setPending(item.shortformId);
    setNotice(null);
    const result =
      next === "published"
        ? await publishShortformAction(shopUuid, item.shortformId)
        : await hideShortformAction(shopUuid, item.shortformId);
    setPending(null);
    if (!result.ok) {
      setNotice({ tone: "error", text: result.message });
      return;
    }
    setItems((list) =>
      list.map((row) => (row.shortformId === item.shortformId ? { ...row, status: next } : row))
    );
    setNotice({
      tone: isBackendId(item.shortformId) ? "success" : "info",
      text: isBackendId(item.shortformId)
        ? `"${item.title}" 숏폼을 ${SELLER_SHORTFORM_STATUS_LABEL[next]}했어요.`
        : `(임시) 가짜 데이터라 화면에서만 ${SELLER_SHORTFORM_STATUS_LABEL[next]}으로 바뀌었어요. 새로고침하면 돌아가요.`,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <StudioPageHeading
        crumbs={["판매자 센터", "숏폼 관리"]}
        title="숏폼 관리"
        description="내 쇼핑몰 숏폼을 등록하고 공개 상태를 관리합니다."
        actions={
          <div className="relative">
            <button
              type="button"
              onClick={() => setAddOpen((value) => !value)}
              aria-expanded={addOpen}
              className={studioPrimaryButtonClass}
            >
              <DashboardIcon name="plus" size={16} />
              숏폼 추가하기
            </button>
            {addOpen ? (
              <div className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-line-soft bg-white py-1 shadow-lg">
                <Link
                  href={`${base}/new`}
                  className="flex items-center gap-2 px-4 py-3 text-sm text-neutral hover:bg-page"
                >
                  <DashboardIcon name="upload" size={16} />
                  직접 업로드
                </Link>
                <Link
                  href={`${base}/extract`}
                  className="flex items-center gap-2 px-4 py-3 text-sm text-neutral hover:bg-page"
                >
                  <DashboardIcon name="video" size={16} />
                  라이브에서 추출
                </Link>
              </div>
            ) : null}
          </div>
        }
      />

      <div role="tablist" aria-label="숏폼 상태" className="flex flex-wrap gap-2">
        {TABS.map((status) => {
          const active = tab === status;
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(status);
                setPage(0);
              }}
              className={cn(
                "rounded-full border px-4 py-2 text-sm transition-colors",
                active
                  ? "border-primary bg-primary font-semibold text-white"
                  : "border-line bg-white text-neutral-700 hover:border-secondary"
              )}
            >
              {status === "all" ? "전체" : SELLER_SHORTFORM_STATUS_LABEL[status]} {count(status)}
            </button>
          );
        })}
      </div>

      <StudioNoticeBar notice={notice} />

      <div className={cn(studioCardClass, "overflow-x-auto")}>
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="border-b border-line-soft bg-page/60 text-xs font-semibold text-neutral-700">
            <tr>
              <th scope="col" className="w-24 py-4 pl-6">
                썸네일
              </th>
              <th scope="col" className="min-w-44 px-3">
                제목
              </th>
              <th scope="col" className="w-24 px-3">
                상태
              </th>
              <th scope="col" className="w-20 px-3">
                길이
              </th>
              <th scope="col" className="w-24 px-3">
                조회수
              </th>
              <th scope="col" className="w-20 px-3">
                좋아요
              </th>
              <th scope="col" className="w-28 px-3">
                등록일
              </th>
              <th scope="col" className="w-48 px-6 text-right">
                관리
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-16 text-center text-sm text-neutral-500">
                  이 상태의 숏폼이 없어요.
                </td>
              </tr>
            ) : null}
            {rows.map((item) => (
              <tr key={item.shortformId}>
                <td className="py-4 pl-6">
                  <span className="grid h-16 w-11 place-items-center rounded-lg border border-line-soft bg-page text-secondary">
                    <DashboardIcon name="play" size={14} />
                  </span>
                </td>
                <td className="px-3 font-semibold text-neutral">
                  <span className="line-clamp-2">{item.title}</span>
                </td>
                <td className="px-3">
                  <SellerShortformStatusPill status={item.status} />
                </td>
                <td className="px-3 font-mono text-neutral-700">
                  {formatDuration(item.durationSeconds)}
                </td>
                <td className="px-3 text-neutral-700">{formatManCount(item.viewCount)}</td>
                <td className="px-3 text-neutral-700">{item.likeCount.toLocaleString("ko-KR")}</td>
                <td className="px-3 text-neutral-500">
                  {item.createdAt.slice(0, 10).replaceAll("-", ".")}
                </td>
                <td className="px-6">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => void toggle(item)}
                      disabled={pending === item.shortformId}
                      className="h-8 rounded-md border border-line bg-white px-3 text-xs text-neutral hover:border-secondary disabled:opacity-50"
                    >
                      {item.status === "published" ? "숨김" : "공개"}
                    </button>
                    <Link
                      href={`${base}/${encodeURIComponent(item.shortformId)}/edit`}
                      className="inline-flex h-8 items-center rounded-md border border-line bg-white px-3 text-xs text-neutral hover:border-secondary"
                    >
                      수정
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleting(item)}
                      className="h-8 rounded-md border border-danger/30 bg-white px-3 text-xs text-danger hover:bg-danger/5"
                    >
                      삭제
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center">
        <StudioPagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title="숏폼 삭제">
        <p>
          <strong className="text-neutral">{deleting?.title}</strong> 숏폼을 삭제할까요?
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          (임시) 숏폼 삭제 API 연동 전이라 지금은 삭제되지 않아요.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="h-10 rounded-lg bg-surface px-4 text-sm font-medium text-neutral hover:bg-tertiary"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleting(null);
              setNotice({ tone: "info", text: "숏폼 삭제 API 연동 전이라 삭제되지 않았어요." });
            }}
            className="h-10 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90"
          >
            삭제
          </button>
        </div>
      </Modal>
    </div>
  );
}
