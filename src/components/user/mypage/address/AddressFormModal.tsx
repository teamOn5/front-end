"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { saveAddressAction } from "@/actions/user/mypageActions";
import { MypageIcon, type MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import { buttonClass, inputClass } from "@/components/user/mypage/common/mypageUi";
import { cn } from "@/lib/cn";
import { formatPhoneInput } from "@/lib/user/mypageFormat";
import { DELIVERY_MEMO_OPTIONS } from "@/service/profile/address/addressData";
import {
  MAX_ADDRESS_COUNT,
  type AddressKind,
  type DeliveryAddress,
  type DeliveryAddressInput,
} from "@/service/profile/address/addressPort";

const KINDS: { kind: AddressKind; label: string; icon: MypageIconName }[] = [
  { kind: "HOME", label: "집", icon: "home" },
  { kind: "OFFICE", label: "회사", icon: "building" },
  { kind: "ETC", label: "기타", icon: "truck" },
];

const EMPTY: DeliveryAddressInput = {
  label: "",
  kind: "HOME",
  recipientName: "",
  phone: "",
  zipCode: "",
  address1: "",
  address2: "",
  deliveryMemo: DELIVERY_MEMO_OPTIONS[0],
  isDefault: false,
};

/** 다음(카카오) 우편번호 서비스. 처음 누를 때만 불러오고, 못 불러오면 직접 입력한다 */
const POSTCODE_SCRIPT = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

type PostcodeResult = { zonecode: string; roadAddress: string; jibunAddress: string };
type PostcodeWindow = Window & {
  daum?: {
    Postcode: new (options: {
      oncomplete: (data: PostcodeResult) => void;
      width: string;
      height: string;
    }) => { embed: (element: HTMLElement) => void };
  };
};

function loadPostcode(): Promise<boolean> {
  const win = window as PostcodeWindow;
  if (win.daum?.Postcode) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = POSTCODE_SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean((window as PostcodeWindow).daum?.Postcode));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

function toInput(address: DeliveryAddress | null): DeliveryAddressInput {
  if (!address) return EMPTY;
  return {
    label: address.label,
    kind: address.kind,
    recipientName: address.recipientName,
    phone: address.phone,
    zipCode: address.zipCode,
    address1: address.address1,
    address2: address.address2,
    deliveryMemo: address.deliveryMemo,
    isDefault: address.isDefault,
  };
}

/**
 * 배송지 추가 / 수정 모달 (디자인: 상단 제목 고정, 본문 스크롤)
 * address 가 있으면 수정 모드. 저장하면 서버 액션 → 화면 새로고침.
 */
export function AddressFormModal({
  open,
  address,
  registeredCount,
  onClose,
  onSaved,
}: {
  open: boolean;
  address: DeliveryAddress | null;
  registeredCount: number;
  onClose: () => void;
  /** 저장이 끝나면 저장된 배송지를 알려 준다 (예: 주문서에서 바로 고르기) */
  onSaved?: (saved: DeliveryAddress) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<DeliveryAddressInput>(() => toInput(address));
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [pending, startTransition] = useTransition();
  const editing = Boolean(address);
  // 첫 배송지는 자동으로 대표
  const forceDefault = !editing && registeredCount === 0;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const set = <K extends keyof DeliveryAddressInput>(key: K, value: DeliveryAddressInput[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // 주소 검색은 팝업이 아니라 창 안에 펼친다 (팝업은 브라우저가 막는 경우가 많다)
  useEffect(() => {
    const element = searchRef.current;
    const Postcode = (window as PostcodeWindow).daum?.Postcode;
    if (!searching || !element || !Postcode) return;
    element.replaceChildren();
    new Postcode({
      oncomplete: (data) => {
        setForm((prev) => ({
          ...prev,
          zipCode: data.zonecode,
          address1: data.roadAddress || data.jibunAddress,
        }));
        setError(null);
        setSearching(false);
      },
      width: "100%",
      height: "100%",
    }).embed(element);
    element.scrollIntoView({ block: "nearest" });
  }, [searching]);

  const searchAddress = async () => {
    if (searching) {
      setSearching(false);
      return;
    }
    if (!(await loadPostcode())) {
      setManual(true);
      setError("주소 검색을 불러오지 못했어요. 우편번호와 주소를 직접 입력해 주세요.");
      return;
    }
    setSearching(true);
  };

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const saved = await saveAddressAction(address?.addressId ?? null, {
        ...form,
        isDefault: forceDefault || form.isDefault,
      });
      if (!saved.ok) {
        setError(saved.message);
        return;
      }
      onSaved?.(saved.data);
      onClose();
    });
  };

  const label = (text: string, required = true) => (
    <span className="mb-2 block text-sm font-semibold text-neutral">
      {text}
      {required && <span className="ml-0.5 text-danger">*</span>}
    </span>
  );

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-label="배송지 추가 / 수정"
      className="m-auto w-[calc(100%-2rem)] max-w-[576px] overflow-hidden rounded-2xl bg-white p-0 text-neutral shadow-2xl backdrop:bg-neutral/45"
    >
      <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 sm:px-10 sm:pt-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[22px] font-light text-neutral">배송지 추가 / 수정</h2>
            {editing && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-secondary">
                수정 모드
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-5 break-keep text-neutral-500">
            주문 시 빠르게 선택할 수 있도록 정확한 배송 정보를 입력해 주세요. (계정당 최대{" "}
            {MAX_ADDRESS_COUNT}개)
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface text-neutral-700 hover:bg-tertiary"
        >
          <MypageIcon name="close" size={18} />
        </button>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="max-h-[70vh] overflow-y-auto px-6 pb-8 sm:px-10"
      >
        <div className="flex flex-col gap-6 pt-2">
          <div>
            {label("배송지 이름")}
            <div className="mb-2.5 flex flex-wrap gap-2">
              {KINDS.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => set("kind", item.kind)}
                  aria-pressed={form.kind === item.kind}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-medium transition-colors",
                    form.kind === item.kind
                      ? "bg-primary text-white"
                      : "bg-surface text-neutral-700 hover:bg-tertiary"
                  )}
                >
                  <MypageIcon name={item.icon} size={15} />
                  {item.label}
                </button>
              ))}
            </div>
            <div className="relative">
              <input
                value={form.label}
                onChange={(event) => set("label", event.target.value.slice(0, 10))}
                placeholder="예) 우리집, 회사"
                aria-label="배송지 이름"
                className={cn(inputClass, "pr-16")}
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 font-mono text-xs text-neutral-500">
                {form.label.length}/10
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              {label("수령인 성명")}
              <input
                value={form.recipientName}
                onChange={(event) => set("recipientName", event.target.value.slice(0, 20))}
                placeholder="받는 분 이름"
                className={inputClass}
              />
            </label>
            <label className="block">
              {label("휴대폰 번호")}
              <input
                value={form.phone}
                onChange={(event) => set("phone", formatPhoneInput(event.target.value))}
                inputMode="numeric"
                placeholder="010-0000-0000"
                className={cn(inputClass, "font-mono")}
              />
            </label>
          </div>

          <div>
            {label("배송지 주소")}
            <div className="flex gap-2">
              <input
                value={form.zipCode}
                onChange={(event) =>
                  set("zipCode", event.target.value.replace(/\D/g, "").slice(0, 5))
                }
                readOnly={!manual}
                inputMode="numeric"
                placeholder="우편번호"
                aria-label="우편번호"
                className={cn(inputClass, "w-36 font-mono")}
              />
              <button type="button" onClick={searchAddress} className={buttonClass.soft}>
                <MypageIcon name="search" size={16} />
                {searching ? "검색 닫기" : "주소 검색"}
              </button>
            </div>
            {searching && (
              <div
                ref={searchRef}
                className="mt-2 h-[400px] overflow-hidden rounded-lg border border-line"
              />
            )}
            <input
              value={form.address1}
              onChange={(event) => set("address1", event.target.value)}
              readOnly={!manual}
              placeholder="주소 검색으로 기본 주소를 입력해 주세요"
              aria-label="기본 주소"
              className={cn(inputClass, "mt-2", !manual && "bg-card-muted")}
            />
            <input
              value={form.address2}
              onChange={(event) => set("address2", event.target.value.slice(0, 100))}
              placeholder="상세 주소 (동/호수)"
              aria-label="상세 주소"
              className={cn(inputClass, "mt-2")}
            />
          </div>

          <label className="block">
            <span className="mb-2 flex items-center justify-between text-sm text-neutral">
              배송 요청사항
              <span className="text-xs text-neutral-500">택배 기사님 전달</span>
            </span>
            <span className="relative block">
              <select
                value={form.deliveryMemo}
                onChange={(event) => set("deliveryMemo", event.target.value)}
                className={cn(inputClass, "appearance-none pr-10")}
              >
                {[...new Set([...DELIVERY_MEMO_OPTIONS, form.deliveryMemo])].map((memo) => (
                  <option key={memo} value={memo}>
                    {memo}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-neutral-700">
                <MypageIcon name="chevronDown" size={16} />
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg bg-surface px-4 py-4 text-sm text-neutral">
            <input
              type="checkbox"
              checked={forceDefault || form.isDefault || Boolean(address?.isDefault)}
              // 끌 수 없는 경우에도 흐리게 만들지 않는다 (체크된 것이 그대로 보이게)
              aria-readonly={forceDefault || Boolean(address?.isDefault)}
              onChange={(event) => set("isDefault", event.target.checked)}
              className="size-5 accent-primary"
            />
            <span className="flex flex-col gap-0.5">
              기본(대표) 배송지로 설정
              {forceDefault ? (
                <span className="text-xs text-neutral-500">
                  첫 배송지는 자동으로 기본 배송지로 등록돼요.
                </span>
              ) : address?.isDefault ? (
                <span className="text-xs text-neutral-500">
                  기본 배송지를 바꾸려면 다른 배송지를 기본으로 설정해 주세요.
                </span>
              ) : null}
            </span>
          </label>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className={cn(buttonClass.ghost, "px-6")}>
              취소
            </button>
            <button type="submit" disabled={pending} className={cn(buttonClass.primary, "px-6")}>
              <MypageIcon name="checkCircle" size={18} />
              {pending ? "저장 중…" : "배송지 저장하기"}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
