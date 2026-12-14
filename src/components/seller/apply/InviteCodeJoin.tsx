"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { acceptInvitationAction } from "@/app/(seller)/seller/apply/actions";
import { Icon } from "@/components/shared/ui/Icon";
import { sellerLinks } from "@/config/seller/navigation";

import { inputClass } from "./formStyles";

type Result = { ok: true; shopName: string } | { ok: false; message: string } | null;

/**
 * 맨 위 "이미 발급받은 초대코드가 있으신가요?" (SHOP-05 초대 수락)
 * 직원 슬롯이 다 찼으면 입력을 막는다.
 */
export function InviteCodeJoin({ staffSlots }: { staffSlots: number }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Result>(null);
  const [pending, startTransition] = useTransition();
  const full = staffSlots <= 0;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const response = await acceptInvitationAction(code);
      setResult(response.ok ? { ok: true, shopName: response.data.shopName } : response);
    });
  };

  return (
    <section
      id="invite"
      aria-labelledby="invite-title"
      className="scroll-mt-24 rounded-2xl border border-line-soft bg-surface p-5 shadow-[0_6px_24px_-18px_rgba(19,56,38,0.35)] sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-3.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-owner text-primary">
            <Icon name="key" size={18} />
          </span>
          <div>
            <h2 id="invite-title" className="text-base font-medium text-neutral sm:text-lg">
              이미 발급받은 초대코드가 있으신가요?
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-neutral-500">
              기존 쇼핑몰 오너에게 전달받은 초대코드를 입력하면 별도 개설 심사 없이 즉시 직원으로
              합류할 수 있습니다.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
          <label htmlFor="invitation-code" className="sr-only">
            초대코드
          </label>
          <input
            id="invitation-code"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              setResult(null);
            }}
            placeholder="초대코드 입력 (예: LIVE-MONO-8829)"
            autoComplete="off"
            spellCheck={false}
            maxLength={30}
            disabled={full || pending}
            aria-invalid={result?.ok === false || undefined}
            aria-describedby="invitation-result"
            className={`${inputClass} font-mono text-xs sm:w-56 lg:w-60`}
          />
          <button
            type="submit"
            disabled={full || pending || !code.trim()}
            className="h-11 shrink-0 rounded-md border border-line bg-white px-4 text-[13px] font-medium text-neutral transition-colors hover:border-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "확인 중…" : "초대코드 확인 및 참여"}
          </button>
        </form>
      </div>

      <div id="invitation-result" aria-live="polite">
        {full ? (
          <p className="mt-3 text-xs text-danger">
            직원으로 참여할 수 있는 쇼핑몰(최대 3개)이 모두 찼어요.
          </p>
        ) : result?.ok ? (
          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-secondary">
            <Icon name="check" size={14} />
            <span>
              <strong className="font-semibold">{result.shopName}</strong>에 직원으로 합류했어요.
            </span>
            <Link
              href={sellerLinks.studioHome}
              className="font-semibold underline underline-offset-2"
            >
              내 쇼핑몰 관리로 이동
            </Link>
          </p>
        ) : result ? (
          <p className="mt-3 text-xs text-danger" role="alert">
            {result.message}
          </p>
        ) : null}
      </div>
    </section>
  );
}
