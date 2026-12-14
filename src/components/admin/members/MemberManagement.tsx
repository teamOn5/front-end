"use client";

import { useMemo, useState } from "react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  ADMIN_MOCK_NOTICE,
  AdminChip,
  AdminNoticeBar,
  AdminPagination,
  adminCardClass,
  adminDangerButtonClass,
  adminInputClass,
  adminOutlineButtonClass,
  adminPrimaryButtonClass,
  type AdminChipTone,
  type AdminNotice,
} from "@/components/admin/common/adminUi";
import { Modal } from "@/components/shared/ui/Modal";
import { useStoredState } from "@/lib/admin/useStoredState";
import { formatAdminDate, formatAdminDateTime } from "@/lib/admin/adminFormat";
import { formatCount } from "@/lib/count";
import { cn } from "@/lib/cn";
import {
  ADMIN_MEMBER_STATUS_LABEL,
  ADMIN_MEMBER_TYPE_LABEL,
  SUSPEND_PERIODS,
  SUSPEND_REASONS,
  type AdminMember,
  type AdminMemberStatus,
  type AdminMemberType,
} from "@/service/admin/member/adminMemberPort";

const PAGE_SIZE = 10;

const STATUS_TONE: Record<AdminMemberStatus, AdminChipTone> = {
  ACTIVE: "green",
  SUSPENDED: "danger",
  DORMANT: "muted",
};

type TypeFilter = "ALL" | AdminMemberType;
type StatusFilter = "ALL" | AdminMemberStatus;

type Dialog = { kind: "suspend" | "release"; member: AdminMember } | null;

const NO_PATCHES: Record<string, Partial<AdminMember>> = {};

function periodLabel(days: number) {
  return days === 0 ? "영구 정지" : `${days}일`;
}

/** 회원 및 권한 관리: 구매자·판매자 목록, 이용 정지 / 정지 해제 (화면 상태만) */
export function MemberManagement({
  initial,
  initialKeyword,
}: {
  initial: AdminMember[];
  initialKeyword: string;
}) {
  const [patches, savePatches] = useStoredState("livepick-admin-members", NO_PATCHES);
  const members = initial.map((member) => ({ ...member, ...patches[member.memberId] }));
  const [type, setType] = useState<TypeFilter>("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [keyword, setKeyword] = useState(initialKeyword);
  const [page, setPage] = useState(0);
  const [notice, setNotice] = useState<AdminNotice>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reason, setReason] = useState<string>(SUSPEND_REASONS[0]);
  const [period, setPeriod] = useState<number>(SUSPEND_PERIODS[1]);
  const [memo, setMemo] = useState("");

  const filtered = useMemo(() => {
    const word = keyword.trim().toLowerCase();
    return members.filter((member) => {
      if (type !== "ALL" && member.type !== type) return false;
      if (status !== "ALL" && member.status !== status) return false;
      if (!word) return true;
      return [member.name, member.loginId, member.shopName ?? "", member.memberId]
        .join(" ")
        .toLowerCase()
        .includes(word);
    });
  }, [members, type, status, keyword]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const rows = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const stats = [
    { label: "전체 회원", value: members.length, tone: "text-neutral" },
    {
      label: "구매자",
      value: members.filter((m) => m.type === "USER").length,
      tone: "text-neutral",
    },
    {
      label: "판매자",
      value: members.filter((m) => m.type === "SELLER").length,
      tone: "text-neutral",
    },
    {
      label: "이용 정지",
      value: members.filter((m) => m.status === "SUSPENDED").length,
      tone: "text-danger",
    },
  ];

  function openSuspend(member: AdminMember) {
    setReason(SUSPEND_REASONS[0]);
    setPeriod(SUSPEND_PERIODS[1]);
    setMemo("");
    setDialog({ kind: "suspend", member });
  }

  function update(memberId: string, patch: Partial<AdminMember>) {
    savePatches((prev) => ({ ...prev, [memberId]: { ...prev[memberId], ...patch } }));
  }

  function confirmSuspend(member: AdminMember) {
    const until = period === 0 ? null : new Date(Date.now() + period * 86_400_000).toISOString();
    update(member.memberId, {
      status: "SUSPENDED",
      suspension: { reason: memo.trim() ? `${reason} · ${memo.trim()}` : reason, until },
    });
    setNotice({
      tone: "info",
      text: `${member.name}(${member.loginId}) 이용 정지 (${periodLabel(period)}): ${ADMIN_MOCK_NOTICE}`,
    });
    setDialog(null);
  }

  function confirmRelease(member: AdminMember) {
    update(member.memberId, { status: "ACTIVE", suspension: null });
    setNotice({
      tone: "info",
      text: `${member.name}(${member.loginId}) 정지 해제: ${ADMIN_MOCK_NOTICE}`,
    });
    setDialog(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={cn(adminCardClass, "px-5 py-4")}>
            <dt className="text-xs text-neutral-500">{stat.label}</dt>
            <dd className={cn("mt-1 font-display text-2xl font-extrabold", stat.tone)}>
              {formatCount(stat.value)}
              <span className="ml-1 text-xs font-normal text-neutral-500">명</span>
            </dd>
          </div>
        ))}
      </dl>

      <AdminNoticeBar notice={notice} />

      <section className={cn(adminCardClass, "overflow-hidden")} aria-label="회원 목록">
        <header className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="회원 구분" className="flex flex-wrap gap-2">
            {(["ALL", "USER", "SELLER"] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={type === key}
                onClick={() => {
                  setType(key);
                  setPage(0);
                }}
                className={cn(
                  "h-9 rounded-lg border px-4 text-[13px] font-medium transition-colors",
                  type === key
                    ? "border-primary bg-primary text-white"
                    : "border-line bg-white text-neutral-700 hover:border-secondary"
                )}
              >
                {key === "ALL" ? "전체" : ADMIN_MEMBER_TYPE_LABEL[key]}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor="member-status">
              상태
            </label>
            <select
              id="member-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter);
                setPage(0);
              }}
              className={cn(adminInputClass, "h-9 sm:w-32")}
            >
              <option value="ALL">상태 전체</option>
              {(Object.keys(ADMIN_MEMBER_STATUS_LABEL) as AdminMemberStatus[]).map((key) => (
                <option key={key} value={key}>
                  {ADMIN_MEMBER_STATUS_LABEL[key]}
                </option>
              ))}
            </select>
            <label className="relative sm:w-72">
              <span className="sr-only">회원명, 아이디, 스토어명 검색</span>
              <AdminIcon
                name="search"
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="search"
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value);
                  setPage(0);
                }}
                placeholder="회원명, 아이디, 스토어명 검색..."
                className={cn(adminInputClass, "h-9 pl-9")}
              />
            </label>
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[13px]">
            <thead className="border-y border-secondary/20 bg-tertiary/50 text-xs text-neutral-700">
              <tr>
                <th scope="col" className="py-3.5 pl-5 font-medium">
                  회원
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  구분 / 쇼핑몰
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  가입일 / 최근 접속
                </th>
                <th scope="col" className="px-3 py-3.5 text-right font-medium">
                  신고
                </th>
                <th scope="col" className="px-3 py-3.5 text-right font-medium">
                  주문
                </th>
                <th scope="col" className="px-3 py-3.5 font-medium">
                  상태
                </th>
                <th scope="col" className="px-3 py-3.5 pr-5 text-right font-medium">
                  조치
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-sm text-neutral-500">
                    조건에 맞는 회원이 없어요.
                  </td>
                </tr>
              )}
              {rows.map((member) => (
                <tr key={member.memberId} className="align-middle hover:bg-page/70">
                  <td className="py-4 pl-5">
                    <p className="font-medium text-neutral">{member.name}</p>
                    <p className="font-mono text-[11px] text-neutral-500">
                      {member.loginId} · {member.memberId}
                    </p>
                    <p className="font-mono text-[11px] text-neutral-400">{member.email}</p>
                  </td>
                  <td className="px-3 py-4">
                    <AdminChip tone={member.type === "SELLER" ? "primary" : "muted"}>
                      {ADMIN_MEMBER_TYPE_LABEL[member.type]}
                    </AdminChip>
                    {member.shopName && (
                      <p className="mt-1 text-xs text-neutral-700">{member.shopName}</p>
                    )}
                  </td>
                  <td className="px-3 py-4 font-mono text-xs text-neutral-700">
                    <p>{formatAdminDate(member.joinedAt)}</p>
                    <p className="text-neutral-400">{formatAdminDateTime(member.lastLoginAt)}</p>
                  </td>
                  <td
                    className={cn(
                      "px-3 py-4 text-right font-mono",
                      member.reportCount >= 3 ? "font-bold text-danger" : "text-neutral-700"
                    )}
                  >
                    {member.reportCount}
                  </td>
                  <td className="px-3 py-4 text-right font-mono text-neutral-700">
                    {formatCount(member.orderCount)}
                  </td>
                  <td className="max-w-56 px-3 py-4">
                    <AdminChip tone={STATUS_TONE[member.status]} dot>
                      {ADMIN_MEMBER_STATUS_LABEL[member.status]}
                    </AdminChip>
                    {member.suspension && (
                      <p className="mt-1 text-[11px] leading-4 break-keep text-neutral-500">
                        {member.suspension.reason}
                        <br />
                        {member.suspension.until
                          ? `~ ${formatAdminDate(member.suspension.until)}`
                          : "영구 정지"}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-4 pr-5 text-right">
                    {member.status === "SUSPENDED" ? (
                      <button
                        type="button"
                        className={cn(adminOutlineButtonClass, "h-8 px-3 text-xs")}
                        onClick={() => setDialog({ kind: "release", member })}
                      >
                        <AdminIcon name="unlock" size={14} />
                        정지 해제
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={cn(adminDangerButtonClass, "h-8 px-3 text-xs")}
                        onClick={() => openSuspend(member)}
                      >
                        <AdminIcon name="ban" size={14} />
                        이용 정지
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-col gap-3 border-t border-line-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-500">
            검색 결과 <b className="text-neutral">{filtered.length}명</b> / 페이지{" "}
            <b className="text-neutral">{currentPage + 1}</b> / {totalPages}
          </p>
          <AdminPagination page={currentPage} totalPages={totalPages} onChange={setPage} />
        </footer>
      </section>

      <Modal open={dialog?.kind === "suspend"} onClose={() => setDialog(null)} title="이용 정지">
        {dialog?.kind === "suspend" && (
          <div className="flex flex-col gap-4">
            <p>
              <b className="text-neutral">
                {dialog.member.name} ({dialog.member.loginId})
              </b>{" "}
              {ADMIN_MEMBER_TYPE_LABEL[dialog.member.type]}의 이용을 정지합니다.
              {dialog.member.type === "SELLER" && (
                <span className="mt-1 block text-xs text-danger">
                  판매자를 정지하면 운영 중인 쇼핑몰({dialog.member.shopName})도 정지(SUSPENDED)
                  대상이에요.
                </span>
              )}
            </p>
            <fieldset>
              <legend className="text-xs font-semibold text-neutral">정지 사유</legend>
              <div className="mt-2 flex flex-col gap-1.5">
                {SUSPEND_REASONS.map((item) => (
                  <label key={item} className="flex items-center gap-2 text-[13px]">
                    <input
                      type="radio"
                      name="suspend-reason"
                      className="accent-primary"
                      checked={reason === item}
                      onChange={() => setReason(item)}
                    />
                    {item}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-xs font-semibold text-neutral">정지 기간</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SUSPEND_PERIODS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={period === item}
                    onClick={() => setPeriod(item)}
                    className={cn(
                      "h-8 rounded-lg border px-3 text-xs font-medium",
                      period === item
                        ? "border-primary bg-primary text-white"
                        : "border-line bg-white text-neutral-700"
                    )}
                  >
                    {periodLabel(item)}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-neutral">
              관리자 메모 (선택)
              <textarea
                value={memo}
                onChange={(event) => setMemo(event.target.value)}
                maxLength={200}
                rows={2}
                className="rounded-lg border border-line-soft px-3 py-2 text-[13px] font-normal outline-none focus:border-secondary"
              />
            </label>
            <p className="text-xs text-neutral-500">{ADMIN_MOCK_NOTICE}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={adminOutlineButtonClass}
                onClick={() => setDialog(null)}
              >
                취소
              </button>
              <button
                type="button"
                className={adminDangerButtonClass}
                onClick={() => confirmSuspend(dialog.member)}
              >
                정지 (화면만)
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={dialog?.kind === "release"} onClose={() => setDialog(null)} title="정지 해제">
        {dialog?.kind === "release" && (
          <div className="flex flex-col gap-4">
            <p>
              <b className="text-neutral">
                {dialog.member.name} ({dialog.member.loginId})
              </b>
              의 이용 정지를 해제할까요?
            </p>
            {dialog.member.suspension && (
              <p className="rounded-lg bg-page px-3.5 py-2.5 text-xs">
                현재 사유: {dialog.member.suspension.reason}
              </p>
            )}
            <p className="text-xs text-neutral-500">{ADMIN_MOCK_NOTICE}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={adminOutlineButtonClass}
                onClick={() => setDialog(null)}
              >
                취소
              </button>
              <button
                type="button"
                className={adminPrimaryButtonClass}
                onClick={() => confirmRelease(dialog.member)}
              >
                해제 (화면만)
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
