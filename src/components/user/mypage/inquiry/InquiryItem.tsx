"use client";

import Link from "next/link";
import { useState } from "react";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";
import {
  formatDot,
  formatDotTime,
  formatFileSize,
  formatHourMinute,
  formatMonthDayWeekTime,
} from "@/lib/user/mypageFormat";
import { MY_INQUIRY_TYPES, type MyInquiry } from "@/service/inquiry/my/myInquiryPort";

function typeLabel(type: MyInquiry["type"]) {
  return MY_INQUIRY_TYPES.find((item) => item.code === type)?.label ?? type;
}

/** 2025년 3월 2일(목) 16:00 */
function arrivalLabel(iso: string) {
  const day = formatMonthDayWeekTime(iso)
    .replace(/\s(오전|오후).*$/, "")
    .replace(" (", "(");
  return `${formatDot(iso).slice(0, 4)}년 ${day} ${formatHourMinute(iso)}`;
}

/** 문의 한 건 (펼치면 원본 내용 · 첨부 · 답변) */
export function InquiryItem({
  inquiry,
  defaultOpen,
}: {
  inquiry: MyInquiry;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const answered = inquiry.status === "ANSWERED";
  const tag = "rounded px-2 py-0.5 text-[11px]";

  return (
    <article className="rounded-2xl bg-white px-5 py-6 shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)] sm:px-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                tag,
                answered ? "bg-surface text-neutral-700" : "bg-[#fde8e8] text-danger"
              )}
            >
              {typeLabel(inquiry.type)}
            </span>
            <span className="font-mono text-[11px] text-neutral-700">#{inquiry.inquiryNumber}</span>
            {inquiry.order && (
              <span
                className={cn(tag, "inline-flex items-center gap-1 bg-accent-soft text-secondary")}
              >
                <MypageIcon name="truck" size={12} />
                주문연동: <b className="font-semibold">#{inquiry.order.orderNumber}</b>(
                {inquiry.order.productName.length > 18
                  ? `${inquiry.order.productName.slice(0, 18)}…`
                  : inquiry.order.productName}
                {inquiry.order.extraCount > 0 && ` 외 ${inquiry.order.extraCount}건`})
              </span>
            )}
            <span className="font-mono text-[11px] text-neutral-700">
              접수: {formatDotTime(inquiry.createdAt)}
            </span>
          </div>
          {!answered && (
            <div className="mt-2 flex items-center gap-2">
              <span
                className={cn(tag, "cursor-not-allowed bg-surface text-neutral-500")}
                title="문의 수정은 준비 중이에요."
              >
                문의 수정하기
              </span>
              <span
                className={cn(
                  tag,
                  "inline-flex items-center gap-1 bg-[#fde8e8] font-semibold text-danger"
                )}
              >
                <span className="size-1.5 rounded-full bg-danger" />
                답변 대기중
              </span>
            </div>
          )}
          <h3 className="mt-2 flex items-center gap-1.5 text-base font-semibold text-neutral">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="text-left hover:text-primary"
            >
              {inquiry.title}
            </button>
            {inquiry.attachments.length > 0 && (
              <span className="text-neutral-700" aria-label="첨부 파일 있음">
                <MypageIcon name="paperclip" size={15} />
              </span>
            )}
          </h3>
        </div>
        <div className="flex shrink-0 items-start gap-2">
          {answered && (
            <div className="flex flex-col items-end gap-1">
              <span
                className={cn(
                  tag,
                  "inline-flex items-center gap-1 rounded-full bg-accent-soft font-semibold text-secondary"
                )}
              >
                <MypageIcon name="checkCircle" size={12} />
                답변 완료
              </span>
              {inquiry.answer && (
                <span className="font-mono text-[11px] text-neutral-700">
                  답변일 {formatDotTime(inquiry.answer.answeredAt)}
                </span>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "접기" : "펼치기"}
            className="flex size-8 items-center justify-center rounded-md text-neutral-700 hover:bg-surface"
          >
            <MypageIcon name={open ? "chevronUp" : "chevronDown"} size={16} />
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-5 flex flex-col gap-4">
          <section className="rounded-xl bg-surface px-5 py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm text-neutral">
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                  Q
                </span>
                고객 문의 원본 내용
              </p>
              {inquiry.notifyChannelLabel && (
                <span className="text-[11px] text-neutral-700">
                  알림 수신: {inquiry.notifyChannelLabel}
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-6 whitespace-pre-line text-neutral-700">
              {inquiry.content}
            </p>
            {inquiry.attachments.length > 0 && (
              <>
                <p className="mt-4 text-xs text-neutral-700">
                  첨부 파일 ({inquiry.attachments.length}건)
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {inquiry.attachments.map((file) => (
                    <li
                      key={file.mediaId}
                      className="flex items-center gap-3 rounded-lg bg-white px-3 py-2"
                    >
                      <span className="flex size-9 items-center justify-center rounded bg-surface text-neutral-700">
                        <MypageIcon
                          name={file.contentType === "application/pdf" ? "file" : "image"}
                          size={18}
                        />
                      </span>
                      <span className="text-xs">
                        <span className="block text-neutral">{file.fileName}</span>
                        <span className="block font-mono text-neutral-700">
                          {formatFileSize(file.fileSize)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {inquiry.answer && (
            <section className="rounded-xl bg-surface px-5 py-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary text-white">
                    <MypageIcon name="headset" size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-neutral">
                      {inquiry.answer.responderName}
                    </p>
                    <p className="font-mono text-[11px] text-neutral-700">
                      답변 등록 일시: {formatDotTime(inquiry.answer.answeredAt)}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-neutral-700">
                  티켓 상태: {inquiry.answer.ticketStatusLabel}
                </span>
              </div>
              <p className="mt-4 text-sm leading-6 whitespace-pre-line text-neutral-700">
                {inquiry.answer.content}
              </p>
              {inquiry.answer.shipping && (
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-lg bg-white px-4 py-3 text-xs">
                  <dt className="text-neutral-700">배송사</dt>
                  <dd className="text-right font-semibold text-neutral">
                    {inquiry.answer.shipping.carrier}
                  </dd>
                  <dt className="text-neutral-700">운송장 번호</dt>
                  <dd className="text-right font-mono font-semibold text-neutral">
                    {inquiry.answer.shipping.trackingNumber}
                  </dd>
                  <dt className="text-neutral-700">예상 배송 도착일</dt>
                  <dd className="text-right text-secondary">
                    <b>{arrivalLabel(inquiry.answer.shipping.expectedArrival)}</b> 이전 수령 가능
                  </dd>
                </dl>
              )}
            </section>
          )}
          {!inquiry.answer && (
            <p className="text-xs text-neutral-500">
              담당 상담사가 확인 중이에요. 답변이 등록되면 알림으로 알려 드릴게요.{" "}
              <Link href={mypageRoutes.inquiryNew} className="text-secondary hover:underline">
                추가 문의하기
              </Link>
            </p>
          )}
        </div>
      )}
    </article>
  );
}
