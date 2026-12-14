"use client";

import { useState } from "react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  adminCardClass,
  adminDangerButtonClass,
  adminOutlineButtonClass,
  adminPrimaryButtonClass,
} from "@/components/admin/common/adminUi";
import { cn } from "@/lib/cn";

/** 서류 보완 또는 반려 사유 체크리스트 */
export const REVIEW_REASONS = [
  {
    key: "doc",
    label: "사업자등록증 사본 식별 불가 (해상도·잘림)",
    guide: "사업자등록증 사본을 선명한 PDF 로 다시 올려 주세요.",
  },
  {
    key: "ecommerce",
    label: "통신판매업신고증 지자체 정보 불일치",
    guide:
      "통신판매업신고증의 신고 지자체·신고번호가 등록 정보와 다릅니다. 최신 신고증을 올려 주세요.",
  },
  {
    key: "account",
    label: "정산 계좌 예금주 불일치",
    guide: "정산 계좌 예금주가 사업자명과 달라요. 사업자 명의 계좌로 다시 인증해 주세요.",
  },
  {
    key: "brand",
    label: "브랜드 상표권(KIPRIS) 확인 불가",
    guide: "대표 브랜드의 상표권 등록 또는 사용 허락을 증빙하는 서류를 올려 주세요.",
  },
  {
    key: "category",
    label: "판매 예정 카테고리 운영정책 위반",
    guide:
      "신청한 카테고리 중 플랫폼에서 판매할 수 없는 품목이 있어요. 카테고리를 다시 선택해 주세요.",
  },
] as const;

export type ReviewReasonKey = (typeof REVIEW_REASONS)[number]["key"];

const PRESETS = [
  {
    label: "프리셋 1 (적합)",
    text: "모든 사업자 서류 및 홈택스 대조 완료. KIPRIS 상표권 일치 확인되어 신규 라이브 기획전 우선 입점 조치함.",
  },
  {
    label: "프리셋 2 (기획전)",
    text: "신규 라이브 기획전 참여 조건 확인. 첫 방송 일정 협의 후 기획전 카테고리에 노출 예정.",
  },
];

type FinalDecisionCardProps = {
  memo: string;
  onMemoChange: (memo: string) => void;
  reasons: ReviewReasonKey[];
  onReasonsChange: (reasons: ReviewReasonKey[]) => void;
  /** 승인·반려가 끝났으면 버튼을 막는다 */
  decided: boolean;
  onReject: () => void;
  onSupplement: () => void;
  onApprove: () => void;
  onReset: () => void;
};

/** 최종 심사 결과 (Final Decision): 메모 · 체크리스트 · 반려 / 보완 요청 / 최종 승인 */
export function FinalDecisionCard({
  memo,
  onMemoChange,
  reasons,
  onReasonsChange,
  decided,
  onReject,
  onSupplement,
  onApprove,
  onReset,
}: FinalDecisionCardProps) {
  const [checklistOpen, setChecklistOpen] = useState(false);

  function toggleReason(key: ReviewReasonKey) {
    onReasonsChange(
      reasons.includes(key) ? reasons.filter((item) => item !== key) : [...reasons, key]
    );
  }

  const guides = REVIEW_REASONS.filter((reason) => reasons.includes(reason.key));

  return (
    <section
      className={cn(adminCardClass, "border-2 border-line p-5 shadow-md sm:p-6")}
      aria-label="최종 심사 결과"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5 text-base font-bold text-neutral sm:text-[17px]">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
            <AdminIcon name="gavel" size={16} />
          </span>
          최종 심사 결과 (Final Decision)
        </h2>
        <span className="text-xs text-neutral-500">승인 매니저</span>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label htmlFor="auditor-memo" className="text-xs font-medium text-neutral-700">
          심사관 내부 검토 메모 (Auditor Notes)
        </label>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={decided}
              onClick={() => onMemoChange(preset.text)}
              className="rounded-md border border-line bg-page px-2 py-1 text-[11px] text-neutral-700 hover:border-secondary hover:text-secondary disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
      <textarea
        id="auditor-memo"
        value={memo}
        disabled={decided}
        onChange={(event) => onMemoChange(event.target.value)}
        maxLength={500}
        rows={3}
        placeholder="검토 내용을 적어 주세요. (내부 기록용, 판매자에게 보이지 않아요)"
        className="mt-2 w-full resize-y rounded-xl border border-line-soft bg-white px-4 py-3 text-[13px] leading-6 text-neutral outline-none placeholder:text-neutral-400 focus:border-secondary focus:ring-2 focus:ring-secondary/20 disabled:bg-page"
      />

      <div className="mt-4 rounded-xl border border-line-soft">
        <button
          type="button"
          aria-expanded={checklistOpen}
          onClick={() => setChecklistOpen((open) => !open)}
          className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs text-neutral-700"
        >
          <span className="flex items-center gap-2">
            <AdminIcon name="list" size={16} className="shrink-0 text-secondary" />
            서류 보완 또는 반려 사유 체크리스트 (사유 선택 시 안내 문구 자동 생성)
            {reasons.length > 0 && (
              <span className="rounded-full bg-danger/10 px-1.5 text-[10px] font-bold text-danger">
                {reasons.length}
              </span>
            )}
          </span>
          <AdminIcon
            name="chevronDown"
            size={16}
            className={cn("shrink-0 transition-transform", checklistOpen && "rotate-180")}
          />
        </button>
        {checklistOpen && (
          <div className="border-t border-line-soft px-4 py-3">
            <ul className="flex flex-col gap-2">
              {REVIEW_REASONS.map((reason) => (
                <li key={reason.key}>
                  <label className="flex cursor-pointer items-center gap-2 text-[13px] text-neutral">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={reasons.includes(reason.key)}
                      disabled={decided}
                      onChange={() => toggleReason(reason.key)}
                    />
                    {reason.label}
                  </label>
                </li>
              ))}
            </ul>
            {guides.length > 0 && (
              <div className="mt-3 rounded-lg bg-page px-3.5 py-3 text-xs leading-5 text-neutral-700">
                <p className="font-semibold text-neutral">판매자 안내 문구 (미리보기)</p>
                <ul className="mt-1 list-disc pl-4">
                  {guides.map((reason) => (
                    <li key={reason.key}>{reason.guide}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={adminDangerButtonClass}
            disabled={decided}
            onClick={onReject}
          >
            <AdminIcon name="xCircle" size={16} />
            반려 처리
          </button>
          <button
            type="button"
            className={adminOutlineButtonClass}
            disabled={decided}
            onClick={onSupplement}
          >
            <AdminIcon name="inbox" size={16} />
            서류 보완 요청
          </button>
          {decided && (
            <button type="button" className={adminOutlineButtonClass} onClick={onReset}>
              <AdminIcon name="rotate" size={16} />
              화면 되돌리기
            </button>
          )}
        </div>
        <button
          type="button"
          className={cn(adminPrimaryButtonClass, "px-6")}
          disabled={decided}
          onClick={onApprove}
        >
          <AdminIcon name="checkCircle" size={16} />
          최종 승인
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-1 text-[11px] text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
        <p>승인 시 카카오 알림톡/이메일로 판매자센터 접속 정보 자동 발송 (알림 연동 전)</p>
        <p className="flex items-center gap-1 font-medium text-secondary">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          즉시 활성화
        </p>
      </div>
    </section>
  );
}
