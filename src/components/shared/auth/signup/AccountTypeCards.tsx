import Link from "next/link";

import { signupHref } from "@/config/auth/links";
import { cn } from "@/lib/cn";
import type { SignUpRole } from "@/service/auth/authPort";

import { AuthIcon } from "../AuthIcon";

const cards: {
  role: SignUpRole;
  title: string;
  badge: string;
  icon: "user" | "building";
  description: string;
  tags: string[];
}[] = [
  {
    role: "MEMBER",
    title: "일반 구매회원",
    badge: "PERSONAL",
    icon: "user",
    description: "실시간 라이브 쇼핑, 숏폼 시청, 원클릭 간편 주문 및 마일리지 적립 혜택",
    tags: ["즉시 가입 승인", "쿠폰 즉시 지급"],
  },
  {
    role: "SELLER",
    title: "판매자 / 스튜디오",
    badge: "SELLER",
    icon: "building",
    description: "라이브 방송 송출, 숏폼 클립 편집, 상품 등록 판매 및 정산 관리 솔루션",
    tags: ["사업자 승인 심사 필요", "스튜디오 콘솔 제공"],
  },
];

/**
 * 01. 회원 유형 선택.
 * 가입 role 은 사용자가 고르는 값이 아니라 화면 경로로 정해진다 → 카드는 /signup, /seller/signup 링크다.
 */
export function AccountTypeCards({ role }: { role: SignUpRole }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:gap-4" role="radiogroup" aria-label="회원 유형">
      {cards.map((card) => {
        const active = card.role === role;
        return (
          <Link
            key={card.role}
            href={signupHref(card.role)}
            role="radio"
            aria-checked={active}
            replace
            scroll={false}
            className={cn(
              "flex flex-col rounded-2xl border p-5 transition sm:p-6",
              active
                ? "border-primary bg-primary text-white shadow-[0_6px_16px_rgba(19,56,38,0.22)]"
                : "border-tertiary bg-[#f0faf2] text-neutral hover:border-secondary-300"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <AuthIcon
                  name={card.icon}
                  size={20}
                  className={active ? "text-tertiary" : "text-primary"}
                />
                <span className="text-base font-medium sm:text-[17px]">{card.title}</span>
                <span
                  className={cn(
                    "rounded px-2 py-0.5 text-[10px] font-bold tracking-[0.06em]",
                    active ? "bg-white/10 text-tertiary" : "bg-tertiary text-primary"
                  )}
                >
                  {card.badge}
                </span>
              </div>
              {active ? (
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-primary">
                  <AuthIcon name="check" size={14} strokeWidth={3} />
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="size-6 shrink-0 rounded-full border-2 border-neutral-300"
                />
              )}
            </div>
            <p
              className={cn(
                "mt-3 text-[13px] leading-5 break-keep",
                active ? "text-white/80" : "text-neutral-500"
              )}
            >
              {card.description}
            </p>
            <div
              className={cn(
                "mt-4 flex flex-wrap gap-2 border-t pt-4",
                active ? "border-white/15" : "border-neutral-200"
              )}
            >
              {card.tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "rounded px-2 py-1 text-[11px]",
                    active
                      ? "bg-white/10 text-tertiary"
                      : "border border-neutral-200 bg-white text-neutral-500"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
