import { connection } from "next/server";
import { Suspense } from "react";

import { MypagePageHeader } from "@/components/user/mypage/common/mypageUi";
import { ShortformGrid } from "@/components/user/shortform/list/ShortformGrid";
import { ShortformListFilters } from "@/components/user/shortform/list/ShortformListFilters";
import { parseShortformParams } from "@/components/user/shortform/shortformUrl";
import { shortformViewerService } from "@/service/shortform/viewer";
import { SHORTFORM_LIST_SIZE } from "@/service/shortform/viewer/shortformViewerPort";

/**
 * 숏폼 목록 (/shorts?cat=&sort=)
 * (임시) shortform-service 에 목록 API 가 없어 가짜 데이터로 보여 준다.
 * 로그인 없이 볼 수 있다. 카드를 누르면 뷰어(/shorts/{id})로 간다.
 */
export default function ShortformListPage({ searchParams }: PageProps<"/shorts">) {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pt-8 pb-16 sm:px-6 lg:px-10">
      <MypagePageHeader
        title="숏폼"
        titleClassName="text-[26px] font-extrabold tracking-[-0.035em] text-primary sm:text-[30px] lg:text-[34px]"
        titleBadge={
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-secondary">
            SHORT FORM
          </span>
        }
        description="쇼핑몰이 올린 짧은 영상으로 상품을 둘러보세요."
      />
      <Suspense fallback={<ListSkeleton />}>
        <ShortformListContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ShortformListContent({ searchParams }: Pick<PageProps<"/shorts">, "searchParams">) {
  const state = parseShortformParams(await searchParams);
  await connection();
  const service = shortformViewerService();
  const [categories, list] = await Promise.all([
    service.getCategories(),
    service.getList({
      category: state.category,
      sort: state.sort,
      cursor: null,
      size: SHORTFORM_LIST_SIZE,
    }),
  ]);

  return (
    <>
      <ShortformListFilters categories={categories.data ?? []} state={state} />
      <div className="mt-8">
        {list.data ? (
          <ShortformGrid
            key={`${state.category}-${state.sort}`}
            state={state}
            initial={list.data}
          />
        ) : (
          <p className="rounded-2xl border border-dashed border-line bg-white/70 px-4 py-16 text-center text-sm text-neutral-500">
            {list.message || "숏폼 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요."}
          </p>
        )}
      </div>
    </>
  );
}

function ListSkeleton() {
  return (
    <div aria-busy="true">
      <div className="flex gap-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-9 w-24 animate-pulse rounded-full bg-surface" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="aspect-[9/16] animate-pulse rounded-xl bg-surface" />
        ))}
      </div>
    </div>
  );
}
