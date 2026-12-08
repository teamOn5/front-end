import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { MypageIcon } from "@/components/user/mypage/common/MypageIcon";
import {
  buttonClass,
  MypageEmpty,
  MypageMain,
  MypagePageHeader,
  MypageSkeleton,
} from "@/components/user/mypage/common/mypageUi";
import { MypageSortSelect } from "@/components/user/mypage/common/MypageSortSelect";
import { CategoryExplorer } from "@/components/user/mypage/subscription/CategoryExplorer";
import { SubscribedShopCard } from "@/components/user/mypage/subscription/SubscribedShopCard";
import { mypageRoutes } from "@/config/user/mypageNavigation";
import { cn } from "@/lib/cn";
import { currentTime } from "@/lib/user/mypageFormat";
import { requireUserViewer } from "@/lib/user/userViewer";
import { mySubscriptionService } from "@/service/shop/mySubscription";
import type {
  SubscribedShop,
  SubscriptionCategory,
} from "@/service/shop/mySubscription/mySubscriptionPort";

export const metadata: Metadata = {
  title: "쇼핑몰 구독 관리 | LIVE PICK",
};

type Sort = "recent" | "name" | "live";
type View = "grid" | "list";
type State = {
  d1: string | null;
  d2: string | null;
  d3: string | null;
  q: string;
  sort: Sort;
  view: View;
};

const SORTS: { value: Sort; label: string }[] = [
  { value: "recent", label: "최근 구독순" },
  { value: "name", label: "이름순" },
  { value: "live", label: "라이브 임박순" },
];

function one(value: string | string[] | undefined) {
  return typeof value === "string" && value ? value : null;
}

function hrefOf(state: State, patch: Partial<State>) {
  const next = { ...state, ...patch };
  const params = new URLSearchParams();
  if (next.d1) params.set("d1", next.d1);
  if (next.d2) params.set("d2", next.d2);
  if (next.d3) params.set("d3", next.d3);
  if (next.q) params.set("q", next.q);
  if (next.sort !== "recent") params.set("sort", next.sort);
  if (next.view !== "grid") params.set("view", next.view);
  const query = params.toString();
  return query ? `${mypageRoutes.subscriptions}?${query}` : mypageRoutes.subscriptions;
}

function liveOrder(shop: SubscribedShop) {
  if (!shop.nextLive) return Number.MAX_SAFE_INTEGER;
  if (shop.nextLive.status === "LIVE") return 0;
  return Date.parse(shop.nextLive.scheduledStartAt ?? "") || Number.MAX_SAFE_INTEGER - 1;
}

/**
 * 쇼핑몰 구독 관리 (/mypage/subscriptions?d1=&d2=&d3=&q=&sort=&view=)
 * - 구독 목록·카테고리: 백엔드 API 가 없어 가짜 (service/shop/mySubscription)
 * - 구독 취소: shop-service USER-SHOP-03 (진짜 API 준비됨)
 */
export default function MypageSubscriptionsPage({
  searchParams,
}: PageProps<"/mypage/subscriptions">) {
  return (
    <Suspense fallback={<MypageSkeleton />}>
      <SubscriptionsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SubscriptionsContent({
  searchParams,
}: Pick<PageProps<"/mypage/subscriptions">, "searchParams">) {
  const params = await searchParams;
  const sortParam = one(params.sort);
  const state: State = {
    d1: one(params.d1),
    d2: one(params.d2),
    d3: one(params.d3),
    q: (one(params.q) ?? "").trim().slice(0, 30),
    sort: SORTS.some((sort) => sort.value === sortParam) ? (sortParam as Sort) : "recent",
    view: one(params.view) === "list" ? "list" : "grid",
  };

  const viewer = await requireUserViewer(mypageRoutes.subscriptions);
  await connection();
  const service = mySubscriptionService();
  const [shopsResponse, categoriesResponse] = await Promise.all([
    service.getMySubscriptions(viewer),
    service.getCategories(),
  ]);
  const now = currentTime();
  const shops = shopsResponse.data ?? [];
  const categories = categoriesResponse.data ?? [];

  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = shops
    .filter((shop) => {
      const [c1, c2, c3] = shop.categoryIds;
      if (state.d1 && c1 !== state.d1) return false;
      if (state.d2 && c2 !== state.d2) return false;
      if (state.d3 && c3 !== state.d3) return false;
      if (words.length === 0) return true;
      const text = [shop.shopName, shop.shopNameEn ?? "", shop.categoryLabel, ...shop.categoryPath]
        .join(" ")
        .toLowerCase();
      return words.some((word) => text.includes(word));
    })
    .sort((a, b) => {
      if (state.sort === "name") return a.shopName.localeCompare(b.shopName, "ko");
      if (state.sort === "live") return liveOrder(a) - liveOrder(b);
      return b.subscribedAt.localeCompare(a.subscribedAt);
    });

  const links = (
    items: SubscriptionCategory[] | undefined,
    patch: (id: string) => Partial<State>
  ) =>
    Object.fromEntries(
      (items ?? []).map((item) => [item.id, hrefOf({ ...state, q: state.q }, patch(item.id))])
    );
  const depth1 = categories.find((item) => item.id === state.d1);
  const depth2 = depth1?.children?.find((item) => item.id === state.d2);

  return (
    <MypageMain>
      <MypagePageHeader
        crumbs={[
          { label: "마이페이지", href: mypageRoutes.home },
          { label: "구독 관리" },
          { label: "쇼핑몰 구독" },
        ]}
        title="쇼핑몰 구독 관리"
        description="관심 쇼핑몰과 라이브 크리에이터를 구독하고, 실시간 방송 시작 알림 및 구독자 전용 쿠폰·특가 혜택을 맞춤 설정할 수 있습니다."
        actions={
          <Link href={mypageRoutes.liveReservations} className={buttonClass.ghost}>
            <MypageIcon name="liveTv" size={16} />
            라이브 예약 관리
          </Link>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <h2 className="text-[22px] font-light text-neutral">
          구독 중인 쇼핑몰 &amp; 크리에이터 목록
        </h2>
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] text-secondary">
          전체 <b className="font-mono">{shops.length}</b>개 구독중
        </span>
      </div>

      <CategoryExplorer
        categories={categories}
        selected={[state.d1, state.d2, state.d3]}
        hrefs={[
          links(categories, (id) => ({ d1: id === state.d1 ? null : id, d2: null, d3: null })),
          links(depth1?.children, (id) => ({ d2: id === state.d2 ? null : id, d3: null })),
          links(depth2?.children, (id) => ({ d3: id === state.d3 ? null : id })),
        ]}
        selectedLiveCount={filtered.filter((shop) => shop.nextLive).length}
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <form action={mypageRoutes.subscriptions} className="relative min-w-0 flex-1">
          {state.d1 && <input type="hidden" name="d1" value={state.d1} />}
          {state.d2 && <input type="hidden" name="d2" value={state.d2} />}
          {state.d3 && <input type="hidden" name="d3" value={state.d3} />}
          {state.sort !== "recent" && <input type="hidden" name="sort" value={state.sort} />}
          {state.view !== "grid" && <input type="hidden" name="view" value={state.view} />}
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-700">
            <MypageIcon name="search" size={18} />
          </span>
          <input
            type="search"
            name="q"
            defaultValue={state.q}
            maxLength={30}
            placeholder="쇼핑몰명, 크리에이터명, 취급 카테고리 검색..."
            aria-label="구독 쇼핑몰 검색"
            className="h-11 w-full rounded-xl bg-white pr-4 pl-11 text-sm text-neutral outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-secondary-300"
          />
        </form>
        <MypageSortSelect
          label="정렬"
          value={state.sort}
          className="w-36 [&_select]:bg-white"
          options={SORTS.map((sort) => ({ ...sort, href: hrefOf(state, { sort: sort.value }) }))}
        />
        <span className="flex gap-1">
          {(["grid", "list"] as const).map((view) => (
            <Link
              key={view}
              href={hrefOf(state, { view })}
              aria-label={view === "grid" ? "카드로 보기" : "목록으로 보기"}
              aria-current={state.view === view ? "true" : undefined}
              className={cn(
                "flex size-10 items-center justify-center rounded-lg",
                state.view === view ? "bg-primary text-white" : "text-neutral-700 hover:bg-white"
              )}
            >
              <MypageIcon name={view === "grid" ? "grid" : "list"} size={18} />
            </Link>
          ))}
        </span>
      </div>

      {!shopsResponse.data && (
        <p className="mt-4 text-sm text-danger">
          {shopsResponse.message || "구독 목록을 불러오지 못했어요."}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-5">
        {filtered.length === 0 && (
          <MypageEmpty>
            {shops.length === 0
              ? "구독 중인 쇼핑몰이 없어요."
              : "조건에 맞는 구독 쇼핑몰이 없어요."}
          </MypageEmpty>
        )}
        {filtered.map((shop) => (
          <SubscribedShopCard
            key={shop.shopUuid}
            shop={shop}
            now={now}
            compact={state.view === "list"}
          />
        ))}
      </div>
    </MypageMain>
  );
}
