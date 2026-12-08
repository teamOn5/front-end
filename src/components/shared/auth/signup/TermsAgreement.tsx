"use client";

import { useState } from "react";

import { Modal } from "@/components/shared/ui/Modal";
import {
  marketingChannels,
  marketingTerm,
  type MarketingChannel,
  type SignupTerm,
} from "@/config/auth/terms";
import type { Policy } from "@/types/policy";

import { CheckBox } from "../form/authFormUi";

export type TermsState = {
  agreed: Record<string, boolean>;
  channels: Record<MarketingChannel, boolean>;
};

export function initialTerms(): TermsState {
  return { agreed: {}, channels: { sms: true, email: true, push: true } };
}

/** 04. 약관 동의 — 전체 동의 / 필수 / 선택(채널별) */
export function TermsAgreement({
  terms,
  value,
  onChange,
  error,
}: {
  terms: SignupTerm[];
  value: TermsState;
  onChange: (next: TermsState) => void;
  error?: string;
}) {
  const [open, setOpen] = useState<Policy | null>(null);
  const all = [...terms, marketingTerm];
  const allChecked = all.every((term) => value.agreed[term.id]);

  function setAll(checked: boolean) {
    onChange({
      agreed: Object.fromEntries(all.map((term) => [term.id, checked])),
      channels: { sms: checked, email: checked, push: checked },
    });
  }

  function setOne(id: string, checked: boolean) {
    const next = { ...value, agreed: { ...value.agreed, [id]: checked } };
    // 마케팅 동의를 켜면 채널이 하나도 없을 때 전부 켠다
    if (id === marketingTerm.id && checked && !Object.values(value.channels).some(Boolean)) {
      next.channels = { sms: true, email: true, push: true };
    }
    onChange(next);
  }

  function row(term: SignupTerm) {
    return (
      <div className="flex items-start justify-between gap-3">
        <CheckBox
          checked={Boolean(value.agreed[term.id])}
          onChange={(checked) => setOne(term.id, checked)}
          className="text-[13px] text-neutral-700 sm:text-sm"
        >
          <span className="break-keep">
            <b className={term.required ? "font-semibold text-neutral" : "font-normal"}>
              [{term.required ? "필수" : "선택"}]
            </b>{" "}
            {term.label}
          </span>
        </CheckBox>
        {term.policy && (
          <button
            type="button"
            onClick={() => setOpen(term.policy)}
            className="min-h-9 shrink-0 text-xs whitespace-nowrap text-neutral-400 hover:text-primary"
          >
            {term.action}
            {term.action === "전문보기" && " >"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-tertiary bg-[#f0faf2] px-4 py-2.5 sm:px-5">
        <CheckBox
          checked={allChecked}
          onChange={setAll}
          className="text-sm font-medium text-neutral sm:text-[15px]"
        >
          전체 동의하기
        </CheckBox>
        <span className="text-xs text-neutral-500">필수 및 선택 약관 일괄 승인</span>
      </div>

      <ul className="mt-3 space-y-0.5 px-1 sm:px-2">
        {terms.map((term) => (
          <li key={term.id}>{row(term)}</li>
        ))}
        <li className="pt-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">{row({ ...marketingTerm, policy: null })}</div>
            <span className="mt-1.5 shrink-0 rounded border border-tertiary bg-[#f0faf2] px-2 py-1 text-[10.5px] text-primary">
              쿠폰팩 지급 혜택
            </span>
          </div>
          <div className="flex flex-wrap gap-x-4 pl-6 text-xs text-neutral-700">
            {marketingChannels.map((channel) => (
              <CheckBox
                key={channel.id}
                size="sm"
                checked={Boolean(value.agreed[marketingTerm.id]) && value.channels[channel.id]}
                onChange={(checked) => {
                  const channels = { ...value.channels, [channel.id]: checked };
                  onChange({
                    channels,
                    agreed: {
                      ...value.agreed,
                      [marketingTerm.id]: Object.values(channels).some(Boolean),
                    },
                  });
                }}
              >
                {channel.label}
              </CheckBox>
            ))}
          </div>
        </li>
      </ul>
      {error && (
        <p role="alert" className="mt-2 px-1 text-[11.5px] text-danger">
          {error}
        </p>
      )}

      <Modal open={open !== null} onClose={() => setOpen(null)} title={open?.title ?? ""}>
        {open?.sections.map((section) => (
          <section key={section.heading} className="mb-4 last:mb-0">
            <h3 className="mb-1 font-semibold text-neutral">{section.heading}</h3>
            <p>{section.body}</p>
          </section>
        ))}
      </Modal>
    </div>
  );
}
