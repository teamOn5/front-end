"use client";

import { useState, useTransition } from "react";

import {
  removeMemberAction,
  resetInvitationCodeAction,
} from "@/app/(seller)/studio/[shopUuid]/(owner)/staff/actions";
import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import type {
  ShopAdminStatus,
  ShopInvitationCode,
  ShopMember,
} from "@/service/shop/member/shopMemberPort";
import { SHOP_LIMITS } from "@/service/shop/shopPort";

import { PermissionMatrix } from "./PermissionMatrix";

type StaffManagementProps = {
  shopUuid: string;
  initialMembers: ShopMember[];
  initialCode: ShopInvitationCode | null;
};

type Notice = { tone: "success" | "error"; text: string } | null;

const STAFF_STATUS: Record<ShopAdminStatus, { label: string; dot: string }> = {
  ACTIVE: { label: "직원", dot: "bg-primary" },
  PENDING: { label: "승인 대기", dot: "bg-neutral-400" },
  SUSPENDED: { label: "이용 정지", dot: "bg-danger" },
  REJECTED: { label: "거절됨", dot: "bg-neutral-300" },
};

/** CSV 한 칸 (쉼표·따옴표·줄바꿈이 있으면 따옴표로 감싼다) */
function csvCell(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/**
 * 직원 초대코드 & 권한 관리 (오너 전용)
 * 초대코드 재설정·직원 삭제는 서버 액션(오너 확인 후 shop-service SHOP-24, 25)으로 한다.
 */
export function StaffManagement({ shopUuid, initialMembers, initialCode }: StaffManagementProps) {
  const [members, setMembers] = useState(initialMembers);
  const [code, setCode] = useState(initialCode);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [removingUuid, setRemovingUuid] = useState<string | null>(null);
  const [resetting, startReset] = useTransition();
  const [, startRemove] = useTransition();

  const max = SHOP_LIMITS.maxMembers;
  const total = members.length;
  const ownerCount = members.filter((member) => member.adminRole === "OWNER").length;
  const staffCount = total - ownerCount;
  const percent = Math.min(Math.round((total / max) * 100), 100);
  const remaining = Math.max(max - total, 0);

  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.invitationCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice({ tone: "error", text: "복사하지 못했어요. 코드를 직접 선택해 복사해 주세요." });
    }
  };

  const reset = () => {
    const ok = window.confirm(
      "초대 코드를 재설정할까요?\n지금 코드는 바로 사용할 수 없게 돼요. 이미 참여한 직원에게는 영향이 없어요."
    );
    if (!ok) return;
    setNotice(null);
    startReset(async () => {
      const result = await resetInvitationCodeAction(shopUuid);
      if (result.ok) {
        setCode(result.data);
        setCopied(false);
        setNotice({
          tone: "success",
          text: `새 초대 코드 ${result.data.invitationCode} 로 바꿨어요.`,
        });
      } else {
        setNotice({ tone: "error", text: result.message });
      }
    });
  };

  const remove = (member: ShopMember) => {
    const ok = window.confirm(
      `${member.adminName} 님을 직원 목록에서 삭제할까요?\n삭제하면 이 쇼핑몰 스튜디오에 바로 들어올 수 없어요.`
    );
    if (!ok) return;
    setNotice(null);
    setRemovingUuid(member.userUuid);
    startRemove(async () => {
      const result = await removeMemberAction(shopUuid, member.userUuid);
      setRemovingUuid(null);
      if (result.ok) {
        setMembers(result.data);
        setNotice({ tone: "success", text: `${member.adminName} 님을 삭제했어요.` });
      } else {
        setNotice({ tone: "error", text: result.message });
      }
    });
  };

  const downloadCsv = () => {
    const rows = [
      ["이름", "이메일", "역할", "상태", "참여일"],
      ...members.map((member) => [
        member.adminName,
        member.adminEmail ?? "",
        member.adminRole === "OWNER" ? "오너" : "직원",
        member.adminRole === "OWNER" ? "오너 계정" : STAFF_STATUS[member.adminStatus].label,
        member.approvedAt?.slice(0, 10) ?? "",
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    // 엑셀에서 한글이 깨지지 않게 BOM 을 붙인다
    const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${shopUuid}-staff.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const cardClass =
    "min-w-0 rounded-2xl border border-line-soft bg-white p-5 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-6";

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* 머리말 */}
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <nav aria-label="현재 위치" className="text-[11px] text-neutral-500">
            <ol className="flex flex-wrap items-center gap-1">
              <li>오너 전용 메뉴 (ADMINISTRATION)</li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="font-medium text-secondary">
                직원 초대 & 권한 관리
              </li>
            </ol>
          </nav>
          <h1 className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-medium text-neutral sm:text-[28px]">
            직원 초대 & 권한 관리
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-deep px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
              <DashboardIcon name="lock" size={11} />
              OWNER CONSOLE ONLY
            </span>
          </h1>
          <p className="mt-2 text-xs text-neutral-500 sm:text-[13px]">
            함께 일할 직원을 초대하고 담당 업무 권한을 관리하세요. (스토어 최고관리자/오너 전용)
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-tertiary/70 px-3 py-2 text-[11px] font-medium text-secondary">
          <DashboardIcon name="shieldCheck" size={14} />
          단독 최고 보안 레벨 적용 중
        </span>
      </header>

      {notice ? (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={cn(
            "rounded-xl px-4 py-3 text-xs font-semibold",
            notice.tone === "error" ? "bg-danger/10 text-danger" : "bg-tertiary text-secondary"
          )}
        >
          {notice.text}
        </p>
      ) : null}

      {/* 인원 · 역할 요약 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
        <section className={cardClass} aria-labelledby="staff-headcount">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="staff-headcount"
              className="flex items-center gap-1.5 text-sm font-medium text-neutral"
            >
              <DashboardIcon name="users" size={16} className="text-secondary" />
              참여 인원 현황
            </h2>
            <span className="rounded-full bg-owner/60 px-2.5 py-0.5 text-[10px] font-bold text-primary">
              한도 내 {percent}%
            </span>
          </div>
          <p className="mt-3 flex items-baseline gap-1.5">
            <span className="text-4xl font-bold text-neutral">{total}</span>
            <span className="text-sm text-neutral-500">/ 최대 {max}명</span>
          </p>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-surface"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={total}
            aria-label="참여 인원"
          >
            <div
              className="h-full rounded-full bg-secondary transition-[width]"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-3 flex justify-between text-[11px] text-neutral-500">
            <span>기본 플랜 인원 슬롯</span>
            <span className={cn("font-semibold", remaining > 0 ? "text-secondary" : "text-danger")}>
              {remaining > 0 ? `잔여 ${remaining}석 가능` : "인원 가득 참"}
            </span>
          </p>
        </section>

        <section className={cardClass} aria-labelledby="staff-roles">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="staff-roles"
              className="flex items-center gap-1.5 text-sm font-medium text-neutral"
            >
              <DashboardIcon name="shield" size={16} className="text-secondary" />
              스토어 운영 역할
            </h2>
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-[10px] font-medium text-neutral-500">
              역할 분리 규정 준수
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-neutral sm:text-4xl">
            오너 {ownerCount} · 스태프 {staffCount}
          </p>
          <p className="mt-5 flex flex-wrap justify-between gap-2 border-t border-line-soft pt-3 text-[11px] text-neutral-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-primary-deep" aria-hidden="true" />
              오너 1계정 독점 고정
            </span>
            <span>소유권 이전 시 본인 확인 필수</span>
          </p>
        </section>
      </div>

      {/* 초대 코드 */}
      <section className={cardClass} aria-labelledby="staff-invite">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface text-secondary">
              <DashboardIcon name="key" size={18} />
            </span>
            <div className="min-w-0">
              <h2
                id="staff-invite"
                className="flex flex-wrap items-center gap-2 text-base font-medium text-neutral sm:text-lg"
              >
                스토어 전용 초대 코드
                <span className="rounded-full bg-owner/60 px-2 py-0.5 text-[10px] font-bold text-primary">
                  {remaining > 0 ? "상시 활성" : "인원 가득 참"}
                </span>
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                초대받은 직원이 가입 시 위 초대코드를 입력하면 즉시 [운영 스태프] 권한으로 스토어에
                합류합니다.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg bg-tertiary/70 px-3 py-1.5 text-[11px] font-medium text-secondary">
            <DashboardIcon name="checkCircle" size={14} />
            기본 권한: 운영 스태프 (상품·주문·라이브)
          </span>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-xl bg-page p-3 sm:flex-row sm:items-center sm:p-4">
          <span className="shrink-0 text-[11px] text-neutral-500 sm:pl-1">초대 코드</span>
          <p className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-white px-4 py-3 font-mono text-base font-bold tracking-[0.12em] text-neutral sm:max-w-md sm:text-lg">
            <span className="min-w-0 truncate" aria-live="polite">
              {code?.invitationCode ?? "불러오지 못했어요"}
            </span>
            {code ? (
              <DashboardIcon name="checkCircle" size={16} className="shrink-0 text-secondary" />
            ) : null}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:ml-auto sm:flex">
            <button
              type="button"
              onClick={reset}
              disabled={resetting || !code}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-surface px-4 text-xs font-semibold text-neutral-700 transition-colors hover:bg-tertiary hover:text-primary disabled:opacity-60"
            >
              <DashboardIcon name="refresh" size={14} />
              {resetting ? "재설정 중…" : "코드 재설정"}
            </button>
            <button
              type="button"
              onClick={() => void copy()}
              disabled={!code}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-primary-deep px-4 text-xs font-semibold text-white transition-colors hover:bg-primary disabled:opacity-60"
            >
              <DashboardIcon name="copy" size={14} />
              <span aria-live="polite">{copied ? "복사됨" : "초대 코드 복사"}</span>
            </button>
          </div>
        </div>
        {remaining === 0 ? (
          <p className="mt-2 text-[11px] text-danger">
            인원이 가득 차서 지금은 코드로 새 직원이 참여할 수 없어요. 직원을 삭제하면 자리가
            생겨요.
          </p>
        ) : null}
      </section>

      {/* 직원 목록 · 권한 표 */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section className={cardClass} aria-labelledby="staff-members">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2
                id="staff-members"
                className="flex items-center gap-2 text-base font-medium text-neutral sm:text-lg"
              >
                등록된 스토어 매니저 & 직원 목록
                <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-neutral-500">
                  총 {total}명
                </span>
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                권한 변경 및 가입 승인 현황을 관리합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadCsv}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-neutral-700 hover:bg-page hover:text-primary"
            >
              <DashboardIcon name="download" size={14} />
              CSV 다운로드
            </button>
          </div>

          <div className="relative mt-4 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-left text-xs">
              <caption className="sr-only">스토어 매니저와 직원 목록</caption>
              <thead>
                <tr className="bg-page text-[11px] text-neutral-500">
                  <th scope="col" className="rounded-l-lg px-3 py-2.5 font-medium">
                    이름 / 이메일
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-center font-medium">
                    역할
                  </th>
                  <th scope="col" className="px-3 py-2.5 font-medium">
                    상태
                  </th>
                  <th scope="col" className="rounded-r-lg px-3 py-2.5 text-center font-medium">
                    관리
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {members.map((member) => {
                  const owner = member.adminRole === "OWNER";
                  const status = owner
                    ? { label: "오너 계정", dot: "bg-accent" }
                    : STAFF_STATUS[member.adminStatus];
                  return (
                    <tr key={member.userUuid}>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold",
                              owner ? "bg-primary-deep text-white" : "bg-surface text-neutral-700"
                            )}
                            aria-hidden="true"
                          >
                            {member.adminName.slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1 text-sm font-semibold text-neutral">
                              {member.adminName}
                              {owner ? (
                                <DashboardIcon
                                  name="checkCircle"
                                  size={14}
                                  className="text-secondary"
                                />
                              ) : null}
                            </p>
                            <p className="truncate font-mono text-[11px] text-neutral-500">
                              {member.adminEmail ?? "-"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <span
                          className={cn(
                            "inline-block rounded px-2 py-1 text-[10px] font-bold tracking-wide",
                            owner ? "bg-primary-deep text-white" : "bg-surface text-neutral-700"
                          )}
                        >
                          {owner ? "OWNER 마스터" : "STAFF"}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5",
                            owner ? "text-secondary" : "text-neutral-700"
                          )}
                        >
                          <span
                            className={cn("size-1.5 rounded-full", status.dot)}
                            aria-hidden="true"
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        {owner ? (
                          <span className="text-neutral-400">
                            -<span className="sr-only">오너 계정은 삭제할 수 없어요</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => remove(member)}
                            disabled={removingUuid !== null}
                            className="rounded px-2 py-1 text-xs font-semibold text-danger hover:bg-danger/5 disabled:opacity-50"
                          >
                            {removingUuid === member.userUuid ? "삭제 중…" : "삭제"}
                            <span className="sr-only">: {member.adminName}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-4 flex items-start gap-1.5 border-t border-line-soft pt-4 text-[11px] leading-relaxed text-neutral-500">
            <DashboardIcon name="lock" size={13} className="mt-0.5 shrink-0 text-secondary" />
            스태프 권한은 기본적으로 스토어 정산 및 오너 계정 정보에 접근할 수 없습니다. 보안 암호화
            적용됨.
          </p>
        </section>

        <PermissionMatrix className={cardClass} />
      </div>
    </div>
  );
}
