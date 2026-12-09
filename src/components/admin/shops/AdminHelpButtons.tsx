"use client";

import { useState } from "react";

import { AdminIcon } from "@/components/admin/common/AdminIcon";
import {
  adminOutlineButtonClass,
  adminPrimaryButtonClass,
} from "@/components/admin/common/adminUi";
import { Modal } from "@/components/shared/ui/Modal";

/** 심사 운영 자주 묻는 질문 (관리자용 안내 문구) */
const FAQ = [
  {
    q: "국세청 진위확인 결과가 [휴업]·[폐업]이면 어떻게 하나요?",
    a: "사업자 상태가 정상이 아니면 승인하지 않습니다. 서류 보완 요청으로 최신 사업자등록증명원을 받거나 반려 처리합니다.",
  },
  {
    q: "우선 심사 대상은 어떻게 정해지나요?",
    a: "신규 라이브 기획전 참여가 확정된 쇼핑몰이 우선 심사 대상으로 표시됩니다. 일반 신청보다 먼저 검토합니다.",
  },
  {
    q: "반려와 서류 보완 요청은 무엇이 다른가요?",
    a: "반려는 심사를 끝내고 신청을 닫습니다. 보완 요청은 신청을 유지한 채 판매자에게 서류를 다시 받습니다.",
  },
  {
    q: "정산 통장 예금주가 법인명과 다르면요?",
    a: "법인 사업자는 법인 명의 계좌만 허용합니다. 예금주가 다르면 보완 요청으로 계좌를 다시 인증받습니다.",
  },
];

/** "자주 묻는 질문 (FAQ)" · "새 문의 작성하기" 버튼 */
export function AdminHelpButtons() {
  const [open, setOpen] = useState<"faq" | "inquiry" | null>(null);

  return (
    <>
      <button type="button" className={adminOutlineButtonClass} onClick={() => setOpen("faq")}>
        <AdminIcon name="help" size={16} />
        자주 묻는 질문 (FAQ)
      </button>
      <button type="button" className={adminPrimaryButtonClass} onClick={() => setOpen("inquiry")}>
        <AdminIcon name="edit" size={16} />새 문의 작성하기
      </button>

      <Modal open={open === "faq"} onClose={() => setOpen(null)} title="자주 묻는 질문 (FAQ)">
        <dl className="flex flex-col gap-4">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-xl bg-page px-4 py-3">
              <dt className="font-semibold text-neutral">Q. {item.q}</dt>
              <dd className="mt-1 text-[13px] text-neutral-700">{item.a}</dd>
            </div>
          ))}
        </dl>
      </Modal>

      <Modal open={open === "inquiry"} onClose={() => setOpen(null)} title="새 문의 작성하기">
        <p>
          운영 문의 접수 기능은 아직 준비 중이에요. 문의를 받을 서비스와 API 가 정해지면 이곳에서
          작성할 수 있어요.
        </p>
        <p className="mt-2 text-xs text-neutral-500">
          급한 문의는 사내 운영 채널 또는 고객센터 1588-0000 으로 연락해 주세요.
        </p>
      </Modal>
    </>
  );
}
