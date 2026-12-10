import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/cn";
import { isProductHtmlEmpty, renderProductHtml } from "@/lib/product/productHtml";
import { productHtmlClass } from "@/lib/product/productHtmlClass";
import {
  PRODUCT_DETAIL_IMAGE_MAX,
  type StoreProductDetail,
} from "@/service/product/detail/productDetailPort";

/**
 * PRODUCT DETAIL (서버 컴포넌트)
 * - 기본: 상세 이미지(최대 10장)를 문구 없이 세로로 쌓아 보여 준다.
 * - 판매자가 수정 화면에서 HTML 로 상세를 꾸몄으면(detailContent) 그 HTML 을 대신 보여 준다.
 *   판매자 HTML 은 여기서 한 번 더 걸러서 넣는다 (script·style·on* 속성·class 제거, https 이미지만).
 */
export function ProductDetailContent({ product }: { product: StoreProductDetail }) {
  const html = renderProductHtml(product.detailHtml);
  const useHtml = !isProductHtmlEmpty(html);
  const detailImages = product.detailImageUrls.slice(0, PRODUCT_DETAIL_IMAGE_MAX);

  return (
    <section aria-labelledby="product-detail-title" className="mt-16 sm:mt-24">
      <header className="text-center">
        <p className="text-[11px] font-bold tracking-[0.2em] text-secondary">
          DETAIL &amp; CRAFTSMANSHIP
        </p>
        <h2
          id="product-detail-title"
          className="mt-2 font-display text-2xl font-bold text-neutral sm:text-3xl"
        >
          PRODUCT DETAIL
        </h2>
        <span className="mx-auto mt-4 block h-0.5 w-8 bg-line" aria-hidden="true" />
      </header>

      <div className="mx-auto mt-8 max-w-5xl sm:mt-10">
        {useHtml ? (
          <div
            className={cn(productHtmlClass, "mx-auto max-w-3xl")}
            // renderProductHtml 로 걸러낸 HTML 만 넣는다
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : detailImages.length > 0 ? (
          <ul className="flex flex-col gap-3 sm:gap-4">
            {detailImages.map((url, index) => (
              <li key={`${url}-${index}`} className="overflow-hidden rounded-2xl sm:rounded-3xl">
                <Image
                  src={url}
                  alt={`${product.productName} 상세 이미지 ${index + 1}`}
                  width={1600}
                  height={1200}
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  className="h-auto w-full"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl border border-line-soft bg-surface/60 py-16 text-center text-sm text-neutral-500">
            상세 이미지를 준비 중이에요.
          </p>
        )}
      </div>

      {product.liveHighlight ? (
        <p className="mx-auto mt-6 flex max-w-5xl flex-col gap-3 rounded-2xl border border-line-soft bg-white px-4 py-3 text-xs text-neutral-700 sm:flex-row sm:items-center">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[10px] font-bold tracking-wide text-white">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            LIVE HIGHLIGHT
          </span>
          <span className="min-w-0 flex-1">{product.liveHighlight.text}</span>
          <Link
            href={product.liveHighlight.href}
            className="shrink-0 font-semibold text-secondary hover:underline"
          >
            라이브 보러가기 ›
          </Link>
        </p>
      ) : null}
    </section>
  );
}
