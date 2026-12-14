import Link from "next/link";

import { StudioPageHeading } from "@/components/seller/common/studioUi";
import { cn } from "@/lib/cn";
import { formatDotTime } from "@/lib/user/mypageFormat";
import type { ShopSubscriber } from "@/service/shop/subscriber/shopSubscriberPort";
import type { PageResult } from "@/types/response/pageResult";

/** 구독자 UUID 는 길어서 끝 8자리만 보여 준다 (개인정보는 백엔드가 주지 않는다) */
function shortId(uuid: string) {
  return uuid.slice(-8).toUpperCase();
}

/**
 * 쇼핑몰 구독자 목록 (오너·직원 공통, 조회만)
 * shop-service SHOP-22 GET /api/v1/seller/shop/{shopUuid}/subscriptions
 */
export function SubscriberList({
  basePath,
  result,
  errorMessage,
}: {
  basePath: string;
  result: PageResult<ShopSubscriber> | null;
  errorMessage: string | null;
}) {
  const pageHref = (page: number) => (page > 0 ? `${basePath}?page=${page + 1}` : basePath);

  return (
    <div className="flex flex-col gap-6">
      <StudioPageHeading
        crumbs={["스튜디오", "구독자 관리"]}
        title="구독자 관리"
        description="우리 쇼핑몰을 구독한 고객을 최근 구독순으로 보여 줍니다."
      />

      <div className="rounded-2xl bg-white p-4 shadow-[0_6px_24px_-20px_rgba(19,56,38,0.45)] sm:p-6">
        <p className="text-sm text-neutral-700">
          총 <b className="font-semibold text-primary">{result?.totalElements ?? 0}</b>명
        </p>

        {errorMessage ? (
          <p className="mt-4 text-sm text-danger">{errorMessage}</p>
        ) : result && result.content.length > 0 ? (
          <ul className="mt-4 divide-y divide-line">
            {result.content.map((subscriber, index) => (
              <li
                key={subscriber.subscriberUuid}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="w-8 shrink-0 font-mono text-xs text-neutral-400">
                    {result.page * result.size + index + 1}
                  </span>
                  <span className="truncate font-mono text-neutral">
                    구독자 {shortId(subscriber.subscriberUuid)}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs text-neutral-500">
                  {formatDotTime(subscriber.subscribedAt)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-line py-10 text-center text-sm text-neutral-500">
            아직 구독한 고객이 없어요.
          </p>
        )}

        {result && result.totalPages > 1 && (
          <nav aria-label="페이지" className="mt-5 flex items-center justify-center gap-2">
            {[
              { label: "이전", page: result.page - 1, disabled: result.page <= 0 },
              { label: "다음", page: result.page + 1, disabled: !result.hasNext },
            ].map((item) =>
              item.disabled ? (
                <span
                  key={item.label}
                  className="rounded-lg px-3 py-1.5 text-xs text-neutral-300"
                  aria-disabled="true"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  key={item.label}
                  href={pageHref(item.page)}
                  className={cn(
                    "rounded-lg bg-surface px-3 py-1.5 text-xs text-neutral-700 hover:bg-tertiary"
                  )}
                >
                  {item.label}
                </Link>
              )
            )}
            <span className="font-mono text-xs text-neutral-500">
              {result.page + 1} / {result.totalPages}
            </span>
          </nav>
        )}
      </div>
    </div>
  );
}
