"use client";

import Image from "@/components/shared/media/AppImage";
import Link from "next/link";
import { useState } from "react";

import { studioCardClass } from "@/components/seller/common/studioUi";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { kstDateTime } from "@/components/seller/settings/settingsFormat";
import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import {
  INQUIRY_TYPE_TITLE,
  type InquiryDetail,
  type InquirySummary,
} from "@/service/inquiry/manage/inquiryManagePort";

import { inquiryTime } from "./InquiryListPanel";
import { InquiryReplyComposer } from "./InquiryReplyComposer";

type InquiryDetailPanelProps = {
  shopUuid: string;
  detail: InquiryDetail | null;
  loading: boolean;
  sellerName: string;
  now: number;
  onReplied: (detail: InquiryDetail, summary: InquirySummary | null) => void;
  onMessage: (tone: "success" | "error" | "info", text: string) => void;
};

/** 오른쪽: 선택한 문의 상세 + 답변 작성 + 관리자 내부 메모 */
export function InquiryDetailPanel({
  shopUuid,
  detail,
  loading,
  sellerName,
  now,
  onReplied,
  onMessage,
}: InquiryDetailPanelProps) {
  const [memoOpen, setMemoOpen] = useState(true);

  if (!detail) {
    return (
      <section className={cn(studioCardClass, "grid min-h-80 place-items-center p-6 text-center")}>
        <p className="text-sm text-neutral-500">
          {loading ? "문의를 불러오는 중…" : "왼쪽 목록에서 문의를 골라 주세요."}
        </p>
      </section>
    );
  }

  const waiting = detail.status === "WAITING";

  return (
    <div
      className={cn("flex flex-col gap-5 transition-opacity", loading && "opacity-60")}
      aria-busy={loading}
    >
      <section aria-labelledby="inquiry-detail-title" className={cn(studioCardClass, "p-4 sm:p-5")}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {waiting ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-danger/30 bg-danger/5 px-2 py-1 text-[11px] font-semibold text-danger">
                <span className="size-1.5 rounded-full bg-danger" aria-hidden="true" />
                답변 대기 중
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-tertiary px-2 py-1 text-[11px] font-semibold text-primary">
                <DashboardIcon name="checkCircle" size={12} />
                답변 완료
              </span>
            )}
            <h2 id="inquiry-detail-title" className="text-[15px] font-semibold text-neutral">
              {INQUIRY_TYPE_TITLE[detail.type]}
            </h2>
          </div>
          <span className="font-mono text-[11px] text-neutral-400">#{detail.inquiryNo}</span>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-line-soft bg-page/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-deep text-sm font-bold text-white">
              {detail.customerName.slice(0, 1)}
              {detail.customerName.slice(-1)}
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-neutral">
                {detail.customerName} 님
                {detail.customer?.membershipLabel ? (
                  <span className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    {detail.customer.membershipLabel}
                  </span>
                ) : null}
                {detail.customer ? (
                  <span className="font-mono text-[11px] font-normal text-neutral-400">
                    {detail.customer.phoneMasked}
                  </span>
                ) : null}
              </p>
              {detail.customer ? (
                <p className="mt-1 text-[11px] text-neutral-500">
                  최근 6개월 누적 구매{" "}
                  <b className="text-neutral">{detail.customer.recentPurchaseCount}회</b>
                  <span className="mx-1.5 text-line" aria-hidden="true">
                    |
                  </span>
                  총 결제금액{" "}
                  <b className="text-neutral">
                    ₩{detail.customer.totalPaidAmount.toLocaleString("ko-KR")}
                  </b>
                  <span className="mx-1.5 text-line" aria-hidden="true">
                    |
                  </span>
                  반품 이력 <b className="text-neutral">{detail.customer.returnCount}건</b>
                </p>
              ) : null}
            </div>
          </div>
          <Link
            href={studioHref(shopUuid, "/orders")}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-neutral hover:border-secondary"
          >
            주문 이력 보기
          </Link>
        </div>

        {detail.product ? (
          <div className="mt-3 flex flex-col gap-3 rounded-xl border border-line-soft bg-tertiary/20 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-white text-neutral-400">
                <Image
                  src={detail.product.thumbnailUrl}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <span className="rounded border border-line bg-white px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700">
                  연관 판매 상품
                </span>
                <p className="mt-1 truncate text-sm font-semibold text-neutral">
                  {detail.product.productName}
                  {detail.product.optionLabel ? ` (${detail.product.optionLabel})` : ""}
                </p>
                <p className="mt-0.5 text-xs">
                  <b className="text-neutral">₩{detail.product.price.toLocaleString("ko-KR")}</b>
                  <span className="ml-2 text-secondary">
                    가용 재고: {detail.product.availableStock}개
                  </span>
                </p>
              </div>
            </div>
            <a
              href={`/products/${encodeURIComponent(detail.product.productId)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-medium text-neutral hover:border-secondary"
            >
              상품 페이지 바로가기
              <DashboardIcon name="externalLink" size={13} />
            </a>
          </div>
        ) : null}

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-neutral">고객 문의 원문</h3>
            <span className="font-mono text-[11px] text-neutral-400">
              {kstDateTime(detail.createdAt)}
            </span>
          </div>
          {detail.title ? (
            <p className="mt-2 text-sm font-semibold text-neutral">{detail.title}</p>
          ) : null}
          <blockquote className="mt-2 whitespace-pre-wrap rounded-xl border border-line-soft bg-page/60 px-4 py-4 text-[13px] leading-relaxed text-neutral-700">
            &ldquo;{detail.content}&rdquo;
          </blockquote>
        </div>

        <div className="mt-5">
          {waiting ? (
            <InquiryReplyComposer
              key={detail.inquiryId}
              shopUuid={shopUuid}
              detail={detail}
              sellerName={sellerName}
              onReplied={onReplied}
              onMessage={onMessage}
            />
          ) : detail.reply ? (
            <div className="border-t border-line-soft pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-neutral">등록한 답변</h3>
                <span className="text-[11px] text-neutral-400">
                  {detail.reply.answeredBy} · {inquiryTime(detail.reply.answeredAt, now)}
                </span>
              </div>
              <p className="mt-2 rounded-xl border border-secondary/25 bg-tertiary/20 px-4 py-4 text-[13px] leading-relaxed whitespace-pre-wrap text-neutral-700">
                {detail.reply.content}
              </p>
              {detail.reply.attachments.length > 0 ? (
                <p className="mt-2 text-[11px] text-neutral-500">
                  사진 {detail.reply.attachments.length}장 첨부 ·{" "}
                  {detail.reply.attachments.map((item) => item.fileName).join(", ")}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="inquiry-memo-title" className={cn(studioCardClass, "p-4 sm:p-5")}>
        <div className="flex items-center justify-between gap-2">
          <h2
            id="inquiry-memo-title"
            className="flex items-center gap-2 text-sm font-semibold text-neutral"
          >
            관리자 내부 메모
            <span className="rounded border border-danger/30 bg-danger/5 px-1.5 py-0.5 text-[10px] font-medium text-danger">
              고객 비공개
            </span>
          </h2>
          <button
            type="button"
            onClick={() => setMemoOpen((open) => !open)}
            aria-expanded={memoOpen}
            className="inline-flex items-center gap-0.5 text-[11px] text-neutral-500 hover:text-neutral"
          >
            작성 히스토리 {detail.memos.length}건
            <DashboardIcon
              name="chevronDown"
              size={13}
              className={cn("transition-transform", memoOpen && "rotate-180")}
            />
          </button>
        </div>
        {memoOpen ? (
          detail.memos.length === 0 ? (
            <p className="mt-3 rounded-xl bg-page px-4 py-5 text-center text-xs text-neutral-500">
              남겨진 내부 메모가 없어요.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {detail.memos.map((memo) => (
                <li
                  key={memo.memoId}
                  className="flex gap-3 rounded-xl border border-line-soft px-4 py-3.5"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface text-neutral-700">
                    <DashboardIcon name="users" size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-neutral">
                      {memo.author}
                      <span className="font-mono text-[10px] font-normal text-neutral-400">
                        {inquiryTime(memo.createdAt, now)}
                      </span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-700">{memo.content}</p>
                  </div>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </section>
    </div>
  );
}
