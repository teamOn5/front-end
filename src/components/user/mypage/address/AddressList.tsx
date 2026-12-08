"use client";

import { useState, useTransition } from "react";

import { deleteAddressAction, setDefaultAddressAction } from "@/actions/user/mypageActions";
import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import { buttonClass, MypageCard, MypageEmpty } from "@/components/user/mypage/common/mypageUi";
import { cn } from "@/lib/cn";
import { formatDotTime } from "@/lib/user/mypageFormat";
import { MAX_ADDRESS_COUNT, type DeliveryAddress } from "@/service/profile/address/addressPort";

import { AddressFormModal } from "./AddressFormModal";

type ModalState = { address: DeliveryAddress | null } | null;

/** 수정·삭제·대표 설정 + 모달 열고 닫기 (배송지 화면과 대시보드가 함께 쓴다) */
function useAddressControls() {
  const [modal, setModal] = useState<ModalState>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<{ ok: boolean; message?: string }>) => {
    setError(null);
    startTransition(async () => {
      const done = await action();
      if (!done.ok) setError(done.message ?? "처리하지 못했어요.");
    });
  };

  return {
    modal,
    error,
    pending,
    openNew: () => setModal({ address: null }),
    openEdit: (address: DeliveryAddress) => setModal({ address }),
    close: () => setModal(null),
    remove: (address: DeliveryAddress) => {
      if (!window.confirm(`'${address.label}' 배송지를 삭제할까요?`)) return;
      run(() => deleteAddressAction(address.addressId));
    },
    makeDefault: (address: DeliveryAddress) =>
      run(() => setDefaultAddressAction(address.addressId)),
  };
}

type Controls = ReturnType<typeof useAddressControls>;

function Modal({ controls, count }: { controls: Controls; count: number }) {
  if (!controls.modal) return null;
  return (
    <AddressFormModal
      key={controls.modal.address?.addressId ?? "new"}
      open
      address={controls.modal.address}
      registeredCount={count}
      onClose={controls.close}
    />
  );
}

/** + 새 배송지 추가 (2/3 등록됨) */
export function AddAddressButton({
  count,
  onClick,
  variant = "primary",
}: {
  count: number;
  onClick: () => void;
  variant?: "primary" | "soft";
}) {
  const full = count >= MAX_ADDRESS_COUNT;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={full}
      title={full ? `배송지는 최대 ${MAX_ADDRESS_COUNT}개까지 등록할 수 있어요.` : undefined}
      className={cn(
        variant === "primary" ? buttonClass.primary : buttonClass.ghost,
        variant === "primary" ? "px-6 py-3" : "px-4 py-2 text-xs"
      )}
    >
      <MypageIcon name="plus" size={variant === "primary" ? 18 : 14} />새 배송지 추가 ({count}/
      {MAX_ADDRESS_COUNT} 등록됨)
    </button>
  );
}

// ───────── 배송지 관리 화면 ─────────

/** 등록 현황 ━━━━ 2/3 */
function RegisterGauge({ count }: { count: number }) {
  return (
    <div className="inline-flex items-center gap-3 rounded-full bg-surface px-4 py-2 text-xs text-neutral-700">
      등록 현황
      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-white">
        <span
          className="block h-full rounded-full bg-secondary"
          style={{ width: `${(count / MAX_ADDRESS_COUNT) * 100}%` }}
        />
      </span>
      <span className="font-mono font-semibold text-neutral">
        {count}/{MAX_ADDRESS_COUNT}
      </span>
    </div>
  );
}

export function AddressPageActions({ count }: { count: number }) {
  const controls = useAddressControls();
  return (
    <>
      <RegisterGauge count={count} />
      <AddAddressButton count={count} onClick={controls.openNew} />
      <Modal controls={controls} count={count} />
    </>
  );
}

export function AddressManager({ addresses }: { addresses: DeliveryAddress[] }) {
  const controls = useAddressControls();
  if (addresses.length === 0) {
    return <MypageEmpty>등록된 배송지가 없어요. 새 배송지를 추가해 주세요.</MypageEmpty>;
  }
  return (
    <div className="flex flex-col gap-6">
      {controls.error && (
        <p role="alert" className="text-sm text-danger">
          {controls.error}
        </p>
      )}
      {addresses.map((address) => (
        <MypageCard key={address.addressId} as="article" className="overflow-hidden">
          <div className="px-6 pt-8 pb-6 sm:px-10">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg",
                    address.isDefault ? "bg-primary text-white" : "bg-surface text-neutral-700"
                  )}
                >
                  <MypageIcon name={address.kind === "OFFICE" ? "building" : "home"} size={18} />
                </span>
                <h2 className="text-[22px] font-light text-neutral">{address.label}</h2>
              </div>
              {address.isDefault ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1 text-[11px] font-medium text-white">
                  <span className="size-1.5 rounded-full bg-accent" />
                  대표(기본) 배송지
                </span>
              ) : (
                <span className="rounded-full bg-surface px-3.5 py-1 text-[11px] text-neutral-700">
                  일반 배송지
                </span>
              )}
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] text-neutral-500">수령인</dt>
                <dd
                  className={cn(
                    "mt-1 text-base text-neutral",
                    !address.isDefault && "font-semibold"
                  )}
                >
                  {address.recipientName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-neutral-500">전화번호</dt>
                <dd className="mt-1 font-mono text-sm text-neutral">{address.phone}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl bg-surface px-4 py-4">
              <p className="flex flex-wrap items-center gap-3 text-sm text-neutral">
                <span className="rounded bg-white px-2 py-0.5 font-mono text-xs">
                  [{address.zipCode}]
                </span>
                {address.address1}
              </p>
              <p className="mt-1.5 text-sm text-neutral-700">{address.address2}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="flex items-center gap-2 text-neutral">
                <span className="text-secondary">
                  <MypageIcon name={address.isDefault ? "truck" : "phone"} size={16} />
                </span>
                {address.deliveryMemo}
              </p>
              <p className="font-mono text-xs text-neutral-700">
                최종수정: {formatDotTime(address.updatedAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-page/70 px-6 py-5 sm:px-10">
            {address.isDefault ? (
              <span className="rounded-lg bg-surface px-4 py-2 text-xs text-neutral-500">
                대표 배송지 해제 불가(기본값)
              </span>
            ) : (
              <button
                type="button"
                disabled={controls.pending}
                onClick={() => controls.makeDefault(address)}
                className="rounded-lg bg-accent-soft px-4 py-2 text-xs font-medium text-secondary hover:bg-tertiary disabled:opacity-50"
              >
                대표 배송지로 설정
              </button>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => controls.openEdit(address)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-medium text-neutral shadow-sm hover:text-primary"
              >
                <MypageIcon name="pencil" size={14} />
                수정하기
              </button>
              <button
                type="button"
                disabled={address.isDefault || controls.pending}
                onClick={() => controls.remove(address)}
                title={address.isDefault ? "기본 배송지는 삭제할 수 없어요." : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium",
                  address.isDefault
                    ? "cursor-not-allowed bg-surface text-neutral-300"
                    : "bg-[#fde8e8] text-danger hover:bg-[#fbd5d5]"
                )}
              >
                <MypageIcon name="trash" size={14} />
                삭제
              </button>
            </div>
          </div>
        </MypageCard>
      ))}
      <Modal controls={controls} count={addresses.length} />
    </div>
  );
}

// ───────── 대시보드 요약 ─────────

export function AddressSummary({ addresses }: { addresses: DeliveryAddress[] }) {
  const controls = useAddressControls();
  return (
    <MypageCard className="px-5 py-7 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg text-neutral">배송지 목록 관리</h2>
            <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] text-neutral-700">
              등록 한도:{" "}
              <b className="font-mono">
                {addresses.length}/{MAX_ADDRESS_COUNT}
              </b>
            </span>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            자주 이용하는 주소지를 등록하여 빠른 주문 결제를 진행할 수 있습니다.
          </p>
        </div>
        <AddAddressButton count={addresses.length} onClick={controls.openNew} variant="soft" />
      </div>

      {controls.error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {controls.error}
        </p>
      )}

      {addresses.length === 0 ? (
        <div className="mt-5">
          <MypageEmpty>등록된 배송지가 없어요.</MypageEmpty>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {addresses.map((address) => (
            <article
              key={address.addressId}
              className="flex flex-col rounded-xl bg-surface px-5 py-5"
            >
              <div className="flex items-center gap-2">
                <h3
                  className={cn(
                    "text-lg text-neutral",
                    address.isDefault ? "font-light" : "font-semibold"
                  )}
                >
                  {address.label}
                </h3>
                {address.isDefault && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] text-white">
                    기본배송지
                  </span>
                )}
              </div>
              <p className="mt-2 font-mono text-xs text-neutral-700">
                {address.recipientName} {address.phone}
              </p>
              <p className="mt-2 font-mono text-xs text-neutral-700">[{address.zipCode}]</p>
              <p className="mt-1 text-xs leading-5 text-neutral-700">
                {address.address1}
                <br />
                {address.address2}
              </p>
              <p className="mt-2 text-xs text-neutral-700">배송메모: {address.deliveryMemo}</p>
              <div className="mt-auto flex items-center gap-3 pt-4 text-xs">
                {!address.isDefault && (
                  <button
                    type="button"
                    disabled={controls.pending}
                    onClick={() => controls.makeDefault(address)}
                    className="text-secondary hover:underline disabled:opacity-50"
                  >
                    기본배송지로 설정
                  </button>
                )}
                <span className="ml-auto flex gap-2">
                  <button
                    type="button"
                    onClick={() => controls.openEdit(address)}
                    className="rounded-md bg-white px-2.5 py-1 text-neutral hover:text-primary"
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    disabled={address.isDefault || controls.pending}
                    onClick={() => controls.remove(address)}
                    className={cn(
                      "px-2.5 py-1",
                      address.isDefault
                        ? "cursor-not-allowed text-neutral-400"
                        : "text-danger hover:underline"
                    )}
                  >
                    삭제
                  </button>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
      <Modal controls={controls} count={addresses.length} />
    </MypageCard>
  );
}
