"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { Badge } from "@/components/shared/ui/Badge";
import { Icon } from "@/components/shared/ui/Icon";
import { sellerLinks, sellerOwnerMenu, studioHref } from "@/config/seller/navigation";
import { canEnterStudio, type MyShop } from "@/service/shop/shopPort";

type ShopSwitcherProps = {
  current: MyShop;
  shops: MyShop[];
  onNavigate?: () => void;
};

/**
 * 다른 쇼핑몰로 바꿀 때 지금 보던 메뉴를 유지한다.
 * 단, 직원으로 있는 쇼핑몰로 바꿀 때 오너 전용 메뉴를 보고 있었다면 대시보드로 간다.
 */
function switchHref(pathname: string, from: string, to: MyShop) {
  const base = studioHref(from);
  const subPath = pathname.startsWith(base) ? pathname.slice(base.length) : "";
  const ownerOnly = sellerOwnerMenu.some(
    (item) => subPath === item.path || subPath.startsWith(`${item.path}/`)
  );
  if (to.role === "STAFF" && ownerOnly) return studioHref(to.shopUuid);
  return studioHref(to.shopUuid, subPath);
}

/** 사이드바 맨 위 쇼핑몰 선택 카드. 누르면 내 쇼핑몰 목록이 펼쳐진다. */
export function ShopSwitcher({ current, shops, onNavigate }: ShopSwitcherProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  // 바깥을 누르거나 ESC 로 닫기
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={listId}
        className="flex w-full items-center gap-3 rounded-xl bg-shop-card p-3 text-left transition-colors hover:bg-tertiary"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-deep text-white">
          <Icon name="store" size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold tracking-wide text-secondary">
            LIVE PICK STORE
          </span>
          <span className="block truncate text-[15px] font-bold text-primary">{current.name}</span>
        </span>
        <Icon name="chevronsUpDown" size={18} className="shrink-0 text-neutral-500" />
      </button>

      {open && (
        <div
          id={listId}
          className="absolute inset-x-0 top-full z-20 mt-2 rounded-xl border border-line bg-white p-2 shadow-lg"
        >
          <p className="px-2.5 pt-1 pb-2 text-[11px] font-semibold tracking-[0.12em] text-neutral-400">
            내 쇼핑몰
          </p>
          <ul className="flex flex-col gap-0.5">
            {shops.map((shop) => {
              const selected = shop.shopUuid === current.shopUuid;
              if (!canEnterStudio(shop)) {
                return (
                  <li key={shop.shopUuid}>
                    <div
                      aria-disabled="true"
                      title="운영 정지된 쇼핑몰은 스튜디오에 들어갈 수 없어요"
                      className="flex cursor-not-allowed items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-neutral-400"
                    >
                      <span className="min-w-0 flex-1 truncate">{shop.name}</span>
                      <span className="shrink-0 text-[10px] font-semibold text-danger">
                        운영 정지
                      </span>
                      <span className="size-4 shrink-0" />
                    </div>
                  </li>
                );
              }
              return (
                <li key={shop.shopUuid}>
                  <Link
                    href={switchHref(pathname, current.shopUuid, shop)}
                    onClick={close}
                    aria-current={selected ? "true" : undefined}
                    className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-neutral-700 hover:bg-page hover:text-primary"
                  >
                    <span className="min-w-0 flex-1 truncate">{shop.name}</span>
                    <Badge tone={shop.role === "OWNER" ? "owner" : "staff"}>
                      {shop.role === "OWNER" ? "오너" : "직원"}
                    </Badge>
                    <span className="flex size-4 shrink-0 items-center justify-center text-primary">
                      {selected && <Icon name="check" size={16} />}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 flex flex-col gap-0.5 border-t border-line-soft pt-2">
            <Link
              href={`${sellerLinks.apply}#invite`}
              onClick={close}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-neutral-700 hover:bg-page hover:text-primary"
            >
              <Icon name="key" size={16} />
              직원 코드로 쇼핑몰 추가
            </Link>
            <Link
              href={sellerLinks.apply}
              onClick={close}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-neutral-700 hover:bg-page hover:text-primary"
            >
              <Icon name="plus" size={16} />새 쇼핑몰 입점 신청
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
