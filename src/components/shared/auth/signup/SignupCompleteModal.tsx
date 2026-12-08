"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { authLinks } from "@/config/auth/links";
import type { AccountRole } from "@/service/auth/authPort";

import { AuthIcon } from "../AuthIcon";

export type SignupCompleteInfo = {
  displayName: string;
  email: string;
  /** 서버가 준 역할 */
  role: AccountRole;
  joinedAt: Date;
};

/** 이메일 앞 3글자만 보여 준다 (liv***@naver.com) */
function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  return `${local.slice(0, 3)}***@${domain}`;
}

function formatDate(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
}

/**
 * 가입 완료 모달. 버튼은 서버가 준 role 로 정한다.
 * - 구매자: 쇼핑 시작하기(/) · 마이페이지 확인
 * - 셀러: 입점 신청하기(/seller/apply) · 내 쇼핑몰 관리(/studio)
 */
export function SignupCompleteModal({
  info,
  onClose,
}: {
  info: SignupCompleteInfo;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const seller = info.role === "SELLER";

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const primary = seller
    ? { href: authLinks.sellerApply, label: "입점 신청하러 가기" }
    : { href: authLinks.home, label: "쇼핑 시작하기" };
  const secondary = seller
    ? { href: authLinks.studio, label: "내 쇼핑몰 관리 확인", icon: "building" as const }
    : { href: authLinks.mypage, label: "마이페이지 확인", icon: "card" as const };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="signup-complete-title"
      className="m-auto w-[calc(100%-1.5rem)] max-w-[576px] overflow-hidden rounded-2xl border border-neutral-200 bg-white p-0 text-neutral shadow-2xl backdrop:bg-[#5f6b7f]/95"
    >
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 bg-[#f8faf9] px-5 py-3.5 sm:px-6 sm:py-4">
        <p className="flex min-w-0 items-center gap-2.5 text-[11px] font-semibold tracking-[0.06em] text-neutral-700 sm:text-xs">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />
          <span className="truncate">WELCOME ABOARD • REGISTRATION COMPLETE</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-primary"
        >
          <AuthIcon name="close" size={17} />
        </button>
      </div>

      <div className="flex flex-col items-center px-5 pt-8 pb-7 text-center sm:px-8 sm:pt-9">
        <div className="relative flex size-20 items-center justify-center rounded-full border border-tertiary bg-[#f0faf2] text-primary">
          <AuthIcon name="party" size={34} />
          <span className="absolute -top-0.5 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-primary text-white">
            <AuthIcon name="check" size={12} strokeWidth={3} />
          </span>
        </div>

        <h2
          id="signup-complete-title"
          className="mt-6 text-xl leading-8 break-keep text-neutral sm:text-2xl"
        >
          환영합니다, {info.displayName}님! 회원가입이 완료되었습니다
        </h2>

        <p className="mt-3 inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-full border border-tertiary bg-[#f0faf2] px-4 py-1.5 text-[12px] text-neutral-700">
          <span className="flex items-center gap-1 text-neutral">
            <AuthIcon name="userCircle" size={14} />
            {maskEmail(info.email)}
          </span>
          <span aria-hidden="true" className="text-neutral-300">
            •
          </span>
          <span>{seller ? "판매자 / 스튜디오" : "일반 구매회원"}</span>
          <span aria-hidden="true" className="text-neutral-300">
            •
          </span>
          <span>가입일시: {formatDate(info.joinedAt)}</span>
        </p>

        {seller && (
          <p className="mt-3 text-[12.5px] leading-5 break-keep text-neutral-500">
            판매자 계정이 만들어졌어요. 입점 신청(사업자 정보·서류)이 승인되면 판매를 시작할 수
            있어요.
          </p>
        )}

        <div className="mt-7 flex w-full flex-col gap-3">
          <Link
            href={primary.href}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-[15px] font-medium text-white hover:bg-primary-800"
          >
            {primary.label}
            <AuthIcon name="arrowRight" size={17} />
          </Link>
          <Link
            href={secondary.href}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-[15px] text-neutral-700 hover:border-primary hover:text-primary"
          >
            <AuthIcon name={secondary.icon} size={17} />
            {secondary.label}
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12.5px] text-neutral-700">
          <Link
            href="/notifications"
            className="flex min-h-8 items-center gap-1 hover:text-primary"
          >
            <AuthIcon name="bell" size={14} className="text-amber-500" />
            라이브 방송 알림 설정
          </Link>
          <span aria-hidden="true" className="text-neutral-300">
            /
          </span>
          <Link href="/shorts" className="flex min-h-8 items-center gap-1 hover:text-primary">
            <AuthIcon name="play" size={12} />
            숏폼 커머스 먼저 둘러보기
          </Link>
        </div>
      </div>

      <div className="border-t border-neutral-100 bg-[#f8faf9] px-6 py-3.5 text-right font-mono text-[10.5px] tracking-[0.12em] text-neutral-400">
        LIVEPICK-ONBOARDING-V3
      </div>
    </dialog>
  );
}
