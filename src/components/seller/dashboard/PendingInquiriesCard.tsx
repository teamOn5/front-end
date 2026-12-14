import Link from "next/link";

import { studioHref } from "@/config/seller/navigation";
import type { PendingInquiries } from "@/service/inquiry/dashboard/inquiryDashboardPort";

import { CardBadge, CardUnavailable, DashboardCard } from "./DashboardCard";
import { timeAgo } from "./dashboardFormat";

/**
 * 미답변 고객 문의
 * - 오너: "미답변 문의", 아래에 만족도 + CS 센터 바로가기
 * - 직원: "고객 응대 센터 미답변 문의"
 */
export function PendingInquiriesCard({
  inquiries,
  shopUuid,
  isOwner,
  now,
}: {
  inquiries: PendingInquiries | null;
  shopUuid: string;
  isOwner: boolean;
  now: number;
}) {
  const inquiriesHref = studioHref(shopUuid, "/inquiries");

  return (
    <DashboardCard
      icon="chat"
      title={isOwner ? "미답변 문의" : "고객 응대 센터 미답변 문의"}
      titleId="dashboard-pending-inquiries"
      description={isOwner ? "실시간 접수된 고객 1:1 상담" : undefined}
      badge={inquiries ? <CardBadge tone="danger">{inquiries.pendingCount}건</CardBadge> : null}
      action={
        inquiries ? (
          <span className="text-[11px] text-neutral-400">
            평균 응답: {inquiries.averageResponseMinutes}분
          </span>
        ) : null
      }
    >
      {inquiries ? (
        <>
          {inquiries.items.length > 0 ? (
            <ul className="space-y-2.5">
              {inquiries.items.map((inquiry) => (
                <li
                  key={inquiry.inquiryId}
                  className="flex items-center gap-3 rounded-xl bg-surface/70 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[11px]">
                      <span className="font-semibold text-neutral-700">
                        {inquiry.customerName} 고객
                      </span>
                      <span className="text-danger">{timeAgo(inquiry.createdAt, now)}</span>
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-neutral">{inquiry.content}</p>
                  </div>
                  <Link
                    href={inquiriesHref}
                    className="shrink-0 rounded-lg bg-primary-deep px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-primary"
                  >
                    답변 작성
                    <span className="sr-only">: {inquiry.customerName} 고객 문의</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-xs text-neutral-500">
              답변을 기다리는 문의가 없어요.
            </p>
          )}

          {isOwner ? (
            <p className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px] text-neutral-500">
              {inquiries.satisfactionRate !== null ? (
                <span>문의 처리 만족도 {inquiries.satisfactionRate}%</span>
              ) : null}
              <Link
                href={inquiriesHref}
                className="font-semibold text-secondary hover:text-primary"
              >
                CS 센터 바로가기 ›
              </Link>
            </p>
          ) : null}
        </>
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}
