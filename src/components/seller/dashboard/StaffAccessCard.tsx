import Link from "next/link";

import { studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import type { StaffAccess, StaffMemberStatus } from "@/service/shop/dashboard/shopDashboardPort";

import { CopyCodeButton } from "./CopyCodeButton";
import { CardBadge, CardUnavailable, DashboardCard } from "./DashboardCard";
import { DashboardIcon } from "./DashboardIcon";

const STATUS_LABEL: Record<StaffMemberStatus, string> = {
  WORKING: "근무중",
  ACTIVE: "활동중",
  AWAY: "자리비움",
};

/**
 * 직원 초대코드 및 권한 관리
 * - 오너: 코드 [복사] [재설정 → 직원 관리 화면], 직원 칩 2열
 * - 직원: 코드 [복사], "현재 스튜디오 근무 직원" 목록
 */
export function StaffAccessCard({
  staff,
  shopUuid,
  isOwner,
}: {
  staff: StaffAccess | null;
  shopUuid: string;
  isOwner: boolean;
}) {
  return (
    <DashboardCard
      icon="shield"
      title="직원 초대코드 및 권한 관리"
      titleId="dashboard-staff-access"
      badge={
        isOwner ? (
          <CardBadge tone="mint">
            <span className="inline-flex items-center gap-1">
              <DashboardIcon name="lock" size={11} />
              오너 전용 보안 관리
            </span>
          </CardBadge>
        ) : null
      }
    >
      {staff ? (
        <>
          <div className="rounded-xl bg-surface p-3 sm:p-4">
            <p className="text-[11px] text-neutral-500">
              LIVE PICK 인증 활성 초대코드 (초대 가능:{" "}
              <strong className="font-semibold text-secondary">
                잔여 {Math.max(staff.maxStaff - staff.staffCount, 0)}명
              </strong>{" "}
              / 총 {staff.maxStaff}명)
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-lg font-bold tracking-[0.12em] text-neutral sm:text-xl">
                {staff.inviteCode}
              </p>
              <div className="flex gap-1.5">
                <CopyCodeButton code={staff.inviteCode} />
                {isOwner ? (
                  <Link
                    href={studioHref(shopUuid, "/staff")}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[11px] font-semibold text-neutral-700 transition-colors hover:border-secondary-500 hover:text-primary"
                  >
                    <DashboardIcon name="refresh" size={13} />
                    재설정
                  </Link>
                ) : null}
              </div>
            </div>
          </div>

          {!isOwner ? (
            <p className="mt-4 text-xs font-semibold text-neutral-700">현재 스튜디오 근무 직원</p>
          ) : null}
          <ul className={cn("mt-3 grid gap-2", isOwner && "sm:grid-cols-2")}>
            {staff.members.map((member) => (
              <li
                key={member.staffNo}
                className="flex items-center gap-2.5 rounded-xl border border-line-soft px-3 py-2.5"
              >
                {isOwner ? (
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-xs font-bold text-neutral-700">
                    {member.name.slice(0, 1)}
                  </span>
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-neutral">
                    {member.name} 매니저
                    <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                  </p>
                  <p className="truncate text-[10px] text-neutral-400">{member.permission}</p>
                </div>
                <span className="shrink-0 text-[10px] font-semibold text-secondary">
                  {STATUS_LABEL[member.status]}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-4 flex items-start gap-1.5 rounded-xl bg-surface/70 px-3 py-2.5 text-[11px] leading-relaxed text-neutral-500">
            <DashboardIcon name="lock" size={13} className="mt-0.5 shrink-0 text-secondary" />
            오너(대표자) 계정 외에는 정산 계좌 변경, 세무 데이터 열람 및 스토어 핵심 해지 권한
            접근이 영구적으로 차단됩니다.
          </p>
        </>
      ) : (
        <CardUnavailable />
      )}
    </DashboardCard>
  );
}
