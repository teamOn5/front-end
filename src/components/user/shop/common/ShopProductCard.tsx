import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { Icon } from "@/components/shared/ui/Icon";
import { formatWon } from "@/lib/money";
import type { ShopProduct } from "@/service/product/shop/shopProductPort";

type ShopProductCardProps = {
  product: ShopProduct;
  /** 사진 왼쪽 위 BEST 01 표시 */
  rank?: number | null;
  /** 아래 줄: 별점·리뷰 (구독 후 디자인) / 무료배송 (구독 전 디자인) */
  footer: "rating" | "shipping";
};

/** 스토어 상품 카드 (세로 사진 + 분류 · 이름 · 요약 · 가격) */
export function ShopProductCard({ product, rank, footer }: ShopProductCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line-soft bg-white p-2.5 transition-shadow hover:shadow-md sm:p-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface">
        <MediaImage
          src={product.imageUrl}
          alt={product.productName}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {rank && (
          <span className="absolute top-2 left-2 rounded bg-primary px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
            BEST {String(rank).padStart(2, "0")}
          </span>
        )}
        <span
          className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-white/90 text-neutral-700"
          aria-hidden="true"
        >
          <Icon name="heart" size={13} />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3 pb-1">
        <p className="font-display text-[9px] font-bold tracking-[0.1em] text-secondary">
          {product.categoryLabel}
        </p>
        <h3 className="mt-1 line-clamp-1 text-[13px] font-semibold text-neutral sm:text-sm">
          <Link href={`/products/${product.productId}`} className="after:absolute after:inset-0">
            {product.productName}
          </Link>
        </h3>
        <p className="mt-0.5 line-clamp-1 text-[10px] text-neutral-500">{product.summary}</p>

        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-3">
          <p className="flex items-baseline gap-1.5 font-mono text-sm font-bold text-neutral sm:text-[15px]">
            {formatWon(product.price)}
            {footer === "rating" && product.originalPrice && (
              <s className="text-[10px] font-medium text-neutral-400">
                {formatWon(product.originalPrice)}
              </s>
            )}
          </p>
          {footer === "shipping" && product.freeShipping && (
            <span className="text-[10px] font-semibold text-secondary">무료배송</span>
          )}
        </div>
        {footer === "rating" && product.reviewCount > 0 && (
          <p className="mt-1 text-[10px] text-neutral-500">
            <span className="text-amber-500">★</span> {product.rating.toFixed(1)} · 리뷰{" "}
            {product.reviewCount}
          </p>
        )}
      </div>
    </article>
  );
}
