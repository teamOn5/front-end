import Link from "next/link";

import { DashboardIcon } from "@/components/seller/dashboard/DashboardIcon";
import { Icon } from "@/components/shared/ui/Icon";
import { cn } from "@/lib/cn";
import { shopHref } from "@/lib/shop/shopRoutes";
import type {
  StorefrontInfo,
  StorefrontNotice,
  StorefrontShop,
} from "@/service/shop/storefront/storefrontPort";

import { noticeDate, STOREFRONT_NOTICE_LABEL } from "../common/noticeLabels";

/** 홈 맨 아래: 스토어 공지사항 (최근 3건) + CONCIERGE & INQUIRIES */
export function ShopHomeBottom({
  shop,
  info,
  notices,
}: {
  shop: StorefrontShop;
  info: StorefrontInfo;
  notices: StorefrontNotice[];
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-5">
      <section
        aria-labelledby="shop-home-notices"
        className="rounded-2xl border border-line-soft bg-white p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="shop-home-notices"
            className="flex items-center gap-2 text-base font-semibold text-neutral"
          >
            <span className="text-secondary">
              <Icon name="megaphone" size={16} />
            </span>
            스토어 공지사항
          </h2>
          <Link
            href={shopHref(shop.shopUuid, "notices")}
            className="inline-flex items-center gap-0.5 text-[11px] text-neutral-500 hover:text-secondary"
          >
            전체보기
            <Icon name="chevronRight" size={12} />
          </Link>
        </div>
        {notices.length === 0 ? (
          <p className="mt-6 text-center text-xs text-neutral-500">등록된 공지사항이 없어요.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line-soft">
            {notices.map((notice) => (
              <li key={notice.noticeUuid}>
                <Link
                  href={`${shopHref(shop.shopUuid, "notices")}#${notice.noticeUuid}`}
                  className="flex items-center gap-3 py-3 text-[13px] text-neutral hover:text-secondary"
                >
                  <span
                    className={cn(
                      "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold",
                      notice.isPinned ? "bg-primary text-white" : "bg-surface text-secondary"
                    )}
                  >
                    {notice.isPinned ? "필독" : STOREFRONT_NOTICE_LABEL[notice.noticeCategory]}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{notice.noticeTitle}</span>
                  <span className="hidden shrink-0 font-mono text-[10px] text-neutral-400 sm:inline">
                    {noticeDate(notice.publishedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConciergeCard shop={shop} info={info} />
    </div>
  );
}

/** CONCIERGE & INQUIRIES 1588-0294 */
export function ConciergeCard({ shop, info }: { shop: StorefrontShop; info: StorefrontInfo }) {
  return (
    <section
      aria-labelledby="shop-concierge"
      className="flex flex-col rounded-2xl bg-card-muted/70 p-5 sm:p-6"
    >
      <div className="flex items-center justify-between">
        <p
          id="shop-concierge"
          className="font-display text-[10px] font-bold tracking-[0.12em] text-secondary"
        >
          CONCIERGE &amp; INQUIRIES
        </p>
      </div>
      <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-neutral">
        {shop.customerServicePhone ?? "-"}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
        {info.customerServiceHours}
        {shop.customerServiceEmail && (
          <>
            <br />
            {shop.customerServiceEmail}
          </>
        )}
      </p>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
        <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary text-[11px] font-bold text-white">
          <DashboardIcon name="edit" size={13} />
          1:1 고객문의
        </span>
        <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-white text-[11px] font-semibold text-neutral">
          <DashboardIcon name="info" size={13} />
          자주 묻는 질문
        </span>
      </div>
    </section>
  );
}
