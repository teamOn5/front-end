import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { parseShortformParams } from "@/components/user/shortform/shortformUrl";
import { ShortformViewer } from "@/components/user/shortform/viewer/ShortformViewer";
import { readShortformAudience } from "@/lib/shortform/shortformViewer";
import { feedCursorAfter, shortformViewerService } from "@/service/shortform/viewer";
import { SHORTFORM_FEED_SIZE } from "@/service/shortform/viewer/shortformViewerPort";

export const metadata: Metadata = { title: "숏폼 | LIVE PICK" };

/**
 * 숏폼 뷰어 (/shorts/{shortformId}?cat=&sort=)
 * - 단건: shortform-service GET /api/shortforms/{id} (API_MODE=api 이고 숫자 ID 일 때 실제 호출)
 * - (임시) 이어지는 피드·연관 상품·댓글은 API 가 없어 가짜 데이터
 * 로그인 전에도 볼 수 있다. 회원 기능만 로그인 안내를 띄운다.
 */
export default function ShortformViewerPage({
  params,
  searchParams,
}: PageProps<"/shorts/[shortformId]">) {
  return (
    <Suspense fallback={<ViewerSkeleton />}>
      <ViewerContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ViewerContent({
  params,
  searchParams,
}: Pick<PageProps<"/shorts/[shortformId]">, "params" | "searchParams">) {
  const { shortformId } = await params;
  const state = parseShortformParams(await searchParams);
  const { isMember, viewer } = await readShortformAudience(state.preview);
  const service = shortformViewerService();

  const detail = await service.getDetail(viewer, shortformId);
  if (detail.status === 404 || detail.status === 400) notFound();
  if (!detail.data) {
    const message =
      detail.status === 401
        ? "숏폼 상세는 아직 로그인해야 볼 수 있어요. (게이트웨이 공개 경로 미등록)"
        : detail.message || "숏폼을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
    return (
      <p className="mx-auto my-16 max-w-xl rounded-2xl border border-dashed border-line bg-white/60 px-4 py-16 text-center text-sm text-neutral-500">
        {message}
      </p>
    );
  }

  const feed = await service.getFeed(viewer, {
    category: state.category,
    sort: state.sort,
    cursor: feedCursorAfter(shortformId, state.category, state.sort),
    size: SHORTFORM_FEED_SIZE,
  });

  return (
    <ShortformViewer
      initialItems={[detail.data, ...(feed.data?.items ?? [])]}
      initialCursor={feed.data?.nextCursor ?? null}
      state={state}
      isMember={isMember}
    />
  );
}

function ViewerSkeleton() {
  return (
    <div
      className="flex h-[calc(100dvh-var(--header-h))] items-center justify-center gap-6 bg-page px-4"
      aria-busy="true"
    >
      <div className="aspect-[9/16] h-[calc(100%-2rem)] max-h-[820px] animate-pulse rounded-3xl bg-neutral/80" />
      <div className="hidden h-[calc(100%-2rem)] max-h-[820px] w-[380px] animate-pulse rounded-3xl bg-white lg:block" />
    </div>
  );
}
