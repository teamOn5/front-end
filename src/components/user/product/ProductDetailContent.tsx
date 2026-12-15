import Image from "@/components/shared/media/AppImage";

import { cn } from "@/lib/cn";
import { isProductHtmlEmpty, renderProductHtml } from "@/lib/product/productHtml";
import { productHtmlClass } from "@/lib/product/productHtmlClass";
import {
  PRODUCT_DETAIL_IMAGE_MAX,
  type StoreProductDetail,
} from "@/service/product/detail/productDetailPort";

/**
 * PRODUCT DETAIL (서버 컴포넌트)
 * - 판매자가 HTML 로 꾸민 상세(detailContent)를 먼저 보여 주고, 그 아래에 상세 이미지(최대 10장)를 세로로 쌓는다.
 *   둘 중 있는 것만 보이고, 둘 다 없으면 준비 중 안내.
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
        ) : null}
        {detailImages.length > 0 ? (
          <ul className={cn("flex flex-col gap-3 sm:gap-4", useHtml && "mt-8 sm:mt-10")}>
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
        ) : useHtml ? null : (
          <p className="rounded-3xl border border-line-soft bg-surface/60 py-16 text-center text-sm text-neutral-500">
            상세 이미지를 준비 중이에요.
          </p>
        )}
      </div>
    </section>
  );
}
