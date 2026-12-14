import Link from "next/link";

import { MypageIcon, type MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import { MypageImage } from "@/components/user/mypage/common/MypageImage";
import { MypageCard } from "@/components/user/mypage/common/mypageUi";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";
import { daysAgo, formatDot, maskPhone } from "@/lib/user/mypageFormat";
import type { MyAccountProfile } from "@/service/profile/me/meProfilePort";

/** 대시보드 맨 위 프로필 카드 */
export function DashboardProfile({ profile, now }: { profile: MyAccountProfile; now: number }) {
  const changedDaysAgo = daysAgo(profile.updatedAt, now);
  return (
    <MypageCard className="flex flex-col gap-5 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-5">
        <div className="relative size-[76px] shrink-0 overflow-hidden rounded-xl bg-surface">
          {profile.imageUrl ? (
            <MypageImage src={profile.imageUrl} alt="" fill sizes="76px" className="object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center text-2xl font-semibold text-primary">
              {profile.nickname.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[22px] font-light text-neutral">{profile.nickname}</p>
            <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-neutral-500">
              {profile.gradeLabel === "USER" || !profile.gradeLabel
                ? "유저 롤"
                : profile.gradeLabel}
            </span>
          </div>
          {profile.socialProvider && (
            <span className="mt-1 inline-flex items-center gap-1 rounded bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              {profile.socialProvider}
              <span className="font-normal text-secondary">연동계정</span>
            </span>
          )}
          <ul className="mt-1.5 flex flex-col gap-0.5 text-xs text-neutral-700">
            <li className="flex items-center gap-1.5 font-mono">
              <MypageIcon name="phone" size={13} />
              {maskPhone(profile.contact)}
            </li>
            {profile.email && (
              <li className="flex items-center gap-1.5">
                <MypageIcon name="mail" size={13} />
                {profile.email}
              </li>
            )}
            {profile.joinedAt && (
              <li className="flex items-center gap-1.5">
                <MypageIcon name="calendar" size={13} />
                가입일: <span className="font-mono">{formatDot(profile.joinedAt)}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="flex flex-col items-start gap-2 sm:items-end">
        <Link
          href={mypageRoutes.profile}
          className="inline-flex items-center gap-2 rounded-lg bg-surface px-4 py-2.5 text-sm text-neutral hover:bg-tertiary"
        >
          <MypageIcon name="userCog" size={16} />
          개인정보 수정
        </Link>
        {profile.updatedAt && (
          <p className="text-xs text-neutral-700">
            최근 변경일: <span className="font-mono">{formatDot(profile.updatedAt)}</span>
            {changedDaysAgo !== null && changedDaysAgo > 0 && ` (${changedDaysAgo}일 전)`}
          </p>
        )}
      </div>
    </MypageCard>
  );
}

export type DashboardStat = {
  label: string;
  value: number;
  unit: string;
  icon: MypageIconName;
  href: string;
  note: string;
  tone: "danger" | "accent" | "muted";
};

/** 보유 쿠폰팩 · 진행중 주문 · 구독 쇼핑몰 · 미확인 알림 */
export function DashboardStats({ stats }: { stats: DashboardStat[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <Link key={stat.label} href={stat.href} className="group">
          <MypageCard className="flex h-full flex-col px-5 py-6 transition-shadow group-hover:shadow-md">
            <div className="flex items-start justify-between">
              <p className="text-xs text-neutral-700">{stat.label}</p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-surface text-neutral-700">
                <MypageIcon name={stat.icon} size={18} />
              </span>
            </div>
            <p className="-mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-[34px] font-bold text-neutral">{stat.value}</span>
              <span className="text-sm text-neutral-700">{stat.unit}</span>
            </p>
            <p
              className={cn(
                "mt-4 text-xs leading-5 break-keep",
                stat.tone === "danger" && "text-danger",
                stat.tone === "accent" && "font-medium text-secondary",
                stat.tone === "muted" && "text-neutral-500"
              )}
            >
              {stat.tone === "accent" && (
                <span className="mr-1.5 inline-block size-2 rounded-full bg-secondary" />
              )}
              {stat.note}
            </p>
          </MypageCard>
        </Link>
      ))}
    </div>
  );
}
