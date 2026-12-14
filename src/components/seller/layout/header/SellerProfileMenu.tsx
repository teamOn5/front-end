"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import { SHOP_STATUS_BADGE } from "@/components/seller/hub/shopStatusLabel";
import { MediaImage } from "@/components/shared/media/MediaImage";
import { Badge } from "@/components/shared/ui/Badge";
import { Icon } from "@/components/shared/ui/Icon";
import { sellerLinks, studioHref } from "@/config/seller/navigation";
import { cn } from "@/lib/cn";
import { canEnterStudio, type MyShop } from "@/service/shop/shopPort";

type SellerProfileMenuProps = {
  name: string;
  shops: MyShop[];
  /** 지금 보고 있는 쇼핑몰 (스튜디오 안에서만). 목록에서 체크 표시 */
  currentShopUuid?: string;
  /**
   * chip: (김) 김민서 님 · SELLER ⌄  — 쇼핑몰 고르기 전 화면
   * avatar: [이름 칩] (👤) ⌄         — 스튜디오 헤더 (이름 칩은 nameLabel 로 받는다)
   */
  variant: "chip" | "avatar";
  /** avatar 일 때 아이콘 왼쪽에 둘 이름 칩. 눌러도 목록이 펼쳐진다 */
  nameLabel?: ReactNode;
};

/**
 * 판매자 프로필 메뉴
 * - 프로필 아이콘을 누르면 내 쇼핑몰 관리(/studio)로 간다.
 * - 이름이나 화살표(⌄)를 누르면 내 쇼핑몰 목록이 펼쳐지고, 고르면 그 쇼핑몰 대시보드로 바로 간다.
 * - 운영 정지된 쇼핑몰은 목록에 보이지만 누를 수 없다.
 */
export function SellerProfileMenu({
  name,
  shops,
  currentShopUuid,
  variant,
  nameLabel,
}: SellerProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const owned = shops.filter((shop) => shop.role === "OWNER");
  const staffed = shops.filter((shop) => shop.role === "STAFF");

  // 바깥을 누르거나 ESC 로 닫기 (ESC 면 화살표 버튼으로 초점을 돌려준다)
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);
  const toggle = () => setOpen((value) => !value);
  const chevron = (
    <Icon
      name="chevronDown"
      size={16}
      className={cn("shrink-0 transition-transform", open && "rotate-180")}
    />
  );
  // 스튜디오 안에서는 지금 쇼핑몰의 로고를 프로필 사진으로 쓴다 (로고가 없으면 사람 아이콘)
  const currentLogo = shops.find((shop) => shop.shopUuid === currentShopUuid)?.logoUrl ?? null;
  const profileLink = (
    <Link
      href={sellerLinks.studioHome}
      aria-label={`${name} 님 · 내 쇼핑몰 관리`}
      className="grid shrink-0 place-items-center rounded-full transition-opacity hover:opacity-85"
    >
      <span
        className={cn(
          "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-white",
          variant === "chip" ? "size-8 text-xs font-bold" : "size-10"
        )}
        aria-hidden="true"
      >
        {variant === "chip" ? (
          name.slice(0, 1)
        ) : currentLogo ? (
          <MediaImage src={currentLogo} alt="" sizes="40px" className="bg-white" />
        ) : (
          <Icon name="user" size={19} />
        )}
      </span>
    </Link>
  );

  return (
    <div ref={rootRef} className="relative">
      {variant === "chip" ? (
        // (김) = 내 쇼핑몰 관리, [김민서 님 · SELLER ⌄] = 목록 펼치기
        <div className="flex items-center rounded-full border border-line-soft bg-page p-1">
          {profileLink}
          <button
            ref={buttonRef}
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label="내 쇼핑몰 목록 열기"
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2 text-neutral-500 transition-colors hover:bg-surface hover:text-primary sm:pl-2.5"
          >
            <span className="hidden text-sm font-medium whitespace-nowrap text-neutral sm:inline">
              {name} 님 · SELLER
            </span>
            {chevron}
          </button>
        </div>
      ) : (
        // [이름 칩] = 목록 펼치기, (👤) = 내 쇼핑몰 관리, ⌄ = 목록 펼치기
        <div className="flex items-center gap-2 sm:gap-3">
          {nameLabel ? (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls={menuId}
              className="hidden rounded-lg text-left transition-opacity hover:opacity-80 lg:block"
            >
              {nameLabel}
              <span className="sr-only"> · 내 쇼핑몰 목록 열기</span>
            </button>
          ) : null}
          <div className="flex items-center">
            {profileLink}
            <button
              ref={buttonRef}
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-controls={menuId}
              aria-label="내 쇼핑몰 목록 열기"
              className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-surface hover:text-primary"
            >
              {chevron}
            </button>
          </div>
        </div>
      )}

      {open ? (
        <div
          id={menuId}
          className="absolute top-full right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-line bg-white p-2 shadow-[0_16px_40px_-16px_rgba(19,56,38,0.35)]"
        >
          <ShopGroup
            title="내가 운영하는 쇼핑몰"
            shops={owned}
            current={currentShopUuid}
            onPick={close}
          />
          <ShopGroup
            title="직원으로 참여 중인 쇼핑몰"
            shops={staffed}
            current={currentShopUuid}
            onPick={close}
          />
          <div className="mt-1 border-t border-line-soft pt-1">
            <Link
              href={sellerLinks.studioHome}
              onClick={close}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium text-primary hover:bg-page"
            >
              <Icon name="grid" size={16} />내 쇼핑몰 관리 전체 보기
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-neutral-700 hover:bg-page hover:text-danger"
            >
              <Icon name="user" size={16} />
              로그아웃
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ShopGroup({
  title,
  shops,
  current,
  onPick,
}: {
  title: string;
  shops: MyShop[];
  current?: string;
  onPick: () => void;
}) {
  if (shops.length === 0) return null;
  return (
    <div className="py-1">
      <p className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold text-neutral-400">{title}</p>
      <ul className="flex flex-col gap-0.5">
        {shops.map((shop) => {
          const selected = shop.shopUuid === current;
          const status = SHOP_STATUS_BADGE[shop.shopStatus];
          const content = (
            <>
              <span className="relative size-8 shrink-0 overflow-hidden rounded-md border border-line-soft bg-tertiary">
                <MediaImage src={shop.logoUrl} alt="" sizes="32px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{shop.name}</span>
                <span
                  className={cn(
                    "mt-0.5 inline-block rounded-full px-1.5 text-[10px]",
                    status.className
                  )}
                >
                  {status.label}
                </span>
              </span>
              <Badge tone={shop.role === "OWNER" ? "owner" : "staff"}>
                {shop.role === "OWNER" ? "오너" : "직원"}
              </Badge>
              <span className="flex size-4 shrink-0 items-center justify-center text-primary">
                {selected ? <Icon name="check" size={16} /> : null}
              </span>
            </>
          );
          return (
            <li key={shop.shopUuid}>
              {canEnterStudio(shop) ? (
                <Link
                  href={studioHref(shop.shopUuid)}
                  onClick={onPick}
                  aria-current={selected ? "page" : undefined}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-neutral-700 hover:bg-page hover:text-primary"
                >
                  {content}
                </Link>
              ) : (
                <div
                  aria-disabled="true"
                  title="운영 정지된 쇼핑몰은 스튜디오에 들어갈 수 없어요"
                  className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-2 text-neutral-400 opacity-70"
                >
                  {content}
                  <span className="sr-only">(운영 정지로 이동 불가)</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
