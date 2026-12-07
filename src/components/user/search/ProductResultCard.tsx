import Link from "next/link";

import { MediaImage } from "@/components/shared/media/MediaImage";
import { formatPrice } from "@/lib/money";
import type { ProductSearchItem } from "@/service/product/search/productSearchPort";

import { ProductLikeButton } from "./ToggleButtons";

/**
 * 상품 검색 결과 카드
 * [정사각 사진 ♡] 브랜드 / 상품명 / 20% 38,400원 48,000원
 * 카드 어디를 눌러도 상품으로 간다 (상품명 링크가 카드를 덮는다). 찜 버튼만 따로 눌린다.
 */
export function ProductResultCard({ product }: { product: ProductSearchItem }) {
  return (
    <article className="group relative">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
        <MediaImage
          src={product.imageUrl}
          alt=""
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <div className="absolute top-2.5 right-2.5">
          <ProductLikeButton productName={product.name} />
        </div>
      </div>

      <p className="mt-3 truncate text-[11px] text-neutral-500">{product.brandName}</p>
      <h3 className="mt-0.5 truncate text-sm font-bold text-neutral">
        <Link
          href={`/products/${product.productId}`}
          className="before:absolute before:inset-0 before:rounded-2xl before:content-[''] group-hover:text-primary"
        >
          {product.name}
        </Link>
      </h3>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 font-mono">
        <span className="text-sm font-bold text-danger sm:text-[15px]">
          {product.discountRate}%
        </span>
        <span className="text-sm font-bold text-neutral sm:text-[15px]">
          <span className="sr-only">판매가</span>
          {formatPrice(product.salePrice)}
        </span>
        <span className="text-[11px] text-neutral-400 line-through">
          <span className="sr-only">정가</span>
          {formatPrice(product.originalPrice)}
        </span>
      </p>
    </article>
  );
}
