import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { MypageIcon, type MypageIconName } from "@/components/user/mypage/common/MypageIcon";
import {
  buttonClass,
  MypageCard,
  MypageEmpty,
  MypageMain,
  MypagePageHeader,
  MypagePagination,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { MypageSortSelect } from "@/components/user/mypage/common/MypageSortSelect";
import { InquiryItem } from "@/components/user/mypage/inquiry/InquiryItem";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";
import { formatDot, currentTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { myInquiryService } from "@/service/inquiry/my";
import {
  MY_INQUIRY_TYPES,
  type MyInquiryQuery,
  type MyInquirySort,
  type MyInquiryStatus,
  type MyInquiryType,
} from "@/service/inquiry/my/myInquiryPort";

export const metadata: Metadata = {
  title: "문의 내역 | LIVE PICK",
};

type View = "list" | "compact";
type State = Omit<MyInquiryQuery, "size"> & { size: 10 | 20; view: View };

const SORTS: { value: MyInquirySort; label: string }[] = [
  { value: "ANSWERED_DESC", label: "최근 답변순" },
  { value: "CREATED_DESC", label: "최근 접수순" },
];

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function hrefOf(state: State, patch: Partial<State>) {
  const next = { ...state, ...patch };
  if (!("page" in patch)) next.page = 0;
  const params = new URLSearchParams();
  if (next.status) params.set("status", next.status);
  if (next.type) params.set("type", next.type);
  if (next.months !== 1) params.set("months", String(next.months));
  if (next.keyword) params.set("q", next.keyword);
  if (next.sort !== "ANSWERED_DESC") params.set("sort", next.sort);
  if (next.size !== 10) params.set("size", String(next.size));
  if (next.view !== "list") params.set("view", next.view);
  if (next.page > 0) params.set("page", String(next.page + 1));
  const query = params.toString();
  return query ? `${mypageRoutes.inquiries}?${query}` : mypageRoutes.inquiries;
}

/**
 * 문의 내역 (/mypage/inquiries?status=&type=&months=&q=&sort=&size=&view=&page=)
 * 사용자 1:1 문의 API 가 백엔드에 없어 가짜 데이터 (service/inquiry/my)
 */
export default function MypageInquiriesPage({ searchParams }: PageProps<"/mypage/inquiries">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <InquiriesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function InquiriesContent({
  searchParams,
}: Pick<PageProps<"/mypage/inquiries">, "searchParams">) {
  const params = await searchParams;
  const status = one(params.status);
  const type = one(params.type);
  const months = Number(one(params.months));
  const page = Number.parseInt(one(params.page) ?? "1", 10);
  const state: State = {
    status: status === "WAITING" || status === "ANSWERED" ? (status as MyInquiryStatus) : null,
    type: MY_INQUIRY_TYPES.some((item) => item.code === type) ? (type as MyInquiryType) : null,
    months: [1, 3, 6].includes(months) ? months : 1,
    keyword: (one(params.q) ?? "").trim().slice(0, 30),
    sort: one(params.sort) === "CREATED_DESC" ? "CREATED_DESC" : "ANSWERED_DESC",
    size: one(params.size) === "20" ? 20 : 10,
    view: one(params.view) === "compact" ? "compact" : "list",
    page: Number.isFinite(page) && page > 0 ? page - 1 : 0,
  };

  const viewer = await requireUserViewer(mypageRoutes.inquiries);
  await connection();
  const response = await myInquiryService().getInquiries(viewer, state);
  const now = currentTime();
  const list = response.data;
  const counts = list?.counts ?? { all: 0, waiting: 0, answered: 0 };
  const result = list?.page;
  const from = result && result.totalElements > 0 ? result.page * result.size + 1 : 0;
  const to = result ? from + result.content.length - 1 : 0;

  const stats: {
    label: string;
    value: number;
    icon: MypageIconName;
    tone: string;
    iconTone: string;
  }[] = [
    {
      label: "전체 문의 내역",
      value: counts.all,
      icon: "message",
      tone: "text-neutral",
      iconTone: "bg-surface text-neutral-700",
    },
    {
      label: "답변 대기중",
      value: counts.waiting,
      icon: "clock",
      tone: "text-danger",
      iconTone: "bg-[#fde8e8] text-danger",
    },
    {
      label: "처리 완료",
      value: counts.answered,
      icon: "checkCircle",
      tone: "text-secondary",
      iconTone: "bg-accent-soft text-secondary",
    },
  ];

  const statusTabs: { value: MyInquiryStatus | null; label: string; count: number }[] = [
    { value: null, label: "전체", count: counts.all },
    { value: "WAITING", label: "답변 대기중", count: counts.waiting },
    { value: "ANSWERED", label: "답변 완료", count: counts.answered },
  ];

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[{ label: "마이페이지", href: mypageRoutes.home }, { label: "문의 내역" }]}
        title="문의 내역"
        description="주문, 결제, 배송, 상품 및 라이브 방송 관련 문의 내역과 담당 전문 상담사의 실시간 처리 현황을 확인하실 수 있습니다."
        actions={
          <>
            <Link href="#inquiry-guide" className={buttonClass.ghost}>
              <MypageIcon name="help" size={16} />
              자주 묻는 질문 (FAQ)
            </Link>
            <Link href={mypageRoutes.inquiryNew} className={buttonClass.primary}>
              <MypageIcon name="edit" size={16} />새 문의 작성하기
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <MypageCard key={stat.label} className="flex items-start justify-between px-5 py-6">
            <div>
              <p className="text-xs text-neutral-700">{stat.label}</p>
              <p className="mt-2 flex items-baseline gap-1">
                <span className={cn("font-mono text-[34px] font-bold", stat.tone)}>
                  {stat.value}
                </span>
                <span className="text-xs text-neutral-700">건</span>
              </p>
            </div>
            <span
              className={cn("flex size-9 items-center justify-center rounded-full", stat.iconTone)}
            >
              <MypageIcon name={stat.icon} size={18} />
            </span>
          </MypageCard>
        ))}
      </div>

      <MypageCard className="mt-6 flex flex-col gap-4 px-5 py-5">
        <div className="inline-flex w-fit flex-wrap gap-1 rounded-lg bg-surface p-1">
          {statusTabs.map((tab) => {
            const active = state.status === tab.value;
            return (
              <Link
                key={tab.label}
                href={hrefOf(state, { status: tab.value })}
                className={cn(
                  "inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs",
                  active ? "bg-primary text-white" : "text-neutral-700 hover:bg-white"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded px-1.5 font-mono text-[11px]",
                    active
                      ? "bg-white/15"
                      : tab.value === "WAITING"
                        ? "bg-[#fde8e8] text-danger"
                        : "bg-accent-soft text-secondary"
                  )}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <MypageSortSelect
            label="문의 유형"
            value={state.type ?? "ALL"}
            className="w-40"
            options={[
              { value: "ALL", label: "전체 문의 유형", href: hrefOf(state, { type: null }) },
              ...MY_INQUIRY_TYPES.map((item) => ({
                value: item.code,
                label: item.label,
                href: hrefOf(state, { type: item.code }),
              })),
            ]}
          />
          <span className="inline-flex gap-1 rounded-lg bg-surface p-1 text-xs">
            {[1, 3, 6].map((value) => (
              <Link
                key={value}
                href={hrefOf(state, { months: value })}
                className={cn(
                  "rounded-md px-3 py-1.5",
                  state.months === value
                    ? "bg-primary text-white"
                    : "text-neutral-700 hover:bg-white"
                )}
              >
                {value === 1 ? "최근 1개월" : `${value}개월`}
              </Link>
            ))}
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-surface px-3 py-2 font-mono text-xs text-neutral">
            <MypageIcon name="calendar" size={14} />
            {formatDot(new Date(now - state.months * 30 * 86_400_000).toISOString())} ~{" "}
            {formatDot(new Date(now).toISOString())}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form action={mypageRoutes.inquiries} className="relative min-w-0 flex-1">
            {state.status && <input type="hidden" name="status" value={state.status} />}
            {state.type && <input type="hidden" name="type" value={state.type} />}
            {state.months !== 1 && <input type="hidden" name="months" value={state.months} />}
            {state.sort !== "ANSWERED_DESC" && (
              <input type="hidden" name="sort" value={state.sort} />
            )}
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-700">
              <MypageIcon name="search" size={17} />
            </span>
            <input
              type="search"
              name="q"
              defaultValue={state.keyword}
              maxLength={30}
              placeholder="문의 제목, 주문번호, 내용 검색..."
              aria-label="문의 검색"
              className="h-10 w-full rounded-lg bg-surface pr-4 pl-11 text-sm outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-secondary-300"
            />
          </form>
          <MypageSortSelect
            label="정렬"
            value={state.sort}
            className="w-36"
            options={SORTS.map((sort) => ({ ...sort, href: hrefOf(state, { sort: sort.value }) }))}
          />
          <span className="flex gap-1 rounded-lg bg-surface p-1">
            {(["list", "compact"] as const).map((view) => (
              <Link
                key={view}
                href={hrefOf(state, { view })}
                aria-label={view === "list" ? "펼쳐 보기" : "접어 보기"}
                aria-current={state.view === view ? "true" : undefined}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md",
                  state.view === view
                    ? "bg-white text-primary shadow-sm"
                    : "text-neutral-500 hover:text-primary"
                )}
              >
                <MypageIcon name={view === "list" ? "list" : "grid"} size={16} />
              </Link>
            ))}
          </span>
        </div>
      </MypageCard>

      {!list && (
        <p className="mt-4 text-sm text-danger">
          {response.message || "문의 내역을 불러오지 못했어요."}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {result && result.content.length === 0 && (
          <MypageEmpty>조건에 맞는 문의 내역이 없어요.</MypageEmpty>
        )}
        {result?.content.map((inquiry, index) => (
          <InquiryItem
            key={inquiry.inquiryId}
            inquiry={inquiry}
            defaultOpen={state.view === "list" && (index === 0 || inquiry.status === "WAITING")}
          />
        ))}
      </div>

      {result && result.totalElements > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-700">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2">
              표시 항목:
              <MypageSortSelect
                label="표시 항목"
                value={String(state.size)}
                className="w-32 [&_select]:bg-white"
                options={[10, 20].map((size) => ({
                  value: String(size),
                  label: `${size}개씩 보기`,
                  href: hrefOf(state, { size: size as 10 | 20 }),
                }))}
              />
            </span>
            <span>
              총 {result.totalElements}건 중 {from}-{to} 표시
            </span>
          </div>
          <MypagePagination
            page={result.page}
            totalPages={result.totalPages}
            withEdges
            hrefFor={(target) => hrefOf(state, { page: target })}
          />
        </div>
      )}

      <section id="inquiry-guide" className="mt-10 rounded-2xl bg-surface px-6 py-8 sm:px-8">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-neutral">
          <MypageIcon name="info" size={20} />
          1:1 문의 이용 가이드 및 유의사항
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: "bellRing" as const,
              title: "실시간 답변 알림 발송",
              body: "전문 상담원이 답변을 등록하면 LIVE PICK 앱·브라우저 푸시 알림으로 즉시 안내해 드리며, 알림 내역에서도 확인하실 수 있습니다.",
            },
            {
              icon: "lock" as const,
              title: "30일 후 열람 전용 전환",
              body: "답변이 완료된 문의는 개인정보 보호법에 의거하여 30일 경과 후 열람 전용 아카이브 상태로 전환되며, 추가 문의는 새 글로 등록해주셔야 합니다.",
            },
            {
              icon: "clock" as const,
              title: "고객센터 운영 시간 안내",
              body: "평일 09:00 ~ 18:00 (점심시간 12:00 ~ 13:00 / 주말·공휴일 휴무), 영업 외 시간 접수 건은 익영업일 09:00부터 순차 처리됩니다.",
            },
          ].map((guide) => (
            <div key={guide.title}>
              <p className="flex items-center gap-2 text-sm font-semibold text-neutral">
                <span className="text-secondary">
                  <MypageIcon name={guide.icon} size={16} />
                </span>
                {guide.title}
              </p>
              <p className="mt-2 text-xs leading-5 break-keep text-neutral-700">{guide.body}</p>
            </div>
          ))}
        </div>
      </section>
    </MypageMain>
  );
}
