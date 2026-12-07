import Image from "next/image";
import Link from "next/link";

import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { isProductHtmlEmpty, renderProductHtml } from "@/lib/product/productHtml";
import { productHtmlClass } from "@/lib/product/productHtmlClass";
import type { StoreProductDetail } from "@/service/product/detail/productDetailPort";

/**
 * PRODUCT DETAIL (서버 컴포넌트)
 * 판매자가 쓴 HTML 은 여기서 한 번 더 걸러서 보여 준다 (script·style·on* 속성·class 제거, https 이미지만).
 * HTML 이 비어 있으면 상세 컷을 세로로 쌓아 보여 준다.
 */
export function ProductDetailContent({ product }: { product: StoreProductDetail }) {
  const html = renderProductHtml(product.detailHtml);
  const empty = isProductHtmlEmpty(html);
  const detailImages = product.images.slice(1).filter((image) => image.url);

  const cards: { icon: DashboardIconName; label: string; value: string; note: string }[] = [
    {
      icon: "hanger",
      label: "소재 (COMPOSITION)",
      value: product.material,
      note: product.materialNote,
    },
    { icon: "store", label: "제조국 (ORIGIN)", value: product.origin, note: product.originNote },
    { icon: "shield", label: "세탁 및 관리 (CARE)", value: product.care, note: product.careNote },
  ];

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

      <div className="mx-auto mt-10 max-w-5xl rounded-3xl border border-line-soft bg-surface/60 p-4 sm:p-8">
        {empty ? (
          detailImages.length > 0 ? (
            <div className="flex flex-col gap-4">
              {detailImages.map((image, index) => (
                <figure
                  key={`${image.url}-${index}`}
                  className="relative overflow-hidden rounded-2xl"
                >
                  <Image
                    src={image.url ?? ""}
                    alt={`${product.productName} 상세 컷 ${index + 1}`}
                    width={1600}
                    height={1200}
                    sizes="(min-width: 1024px) 960px, 100vw"
                    className="h-auto w-full object-cover"
                  />
                  {image.caption ? (
                    <figcaption className="absolute bottom-4 left-4 rounded bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">
                      {image.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-neutral-500">상세 설명을 준비 중이에요.</p>
          )
        ) : (
          <div
            className={cn(productHtmlClass, "mx-auto max-w-3xl")}
            // renderProductHtml 로 걸러낸 HTML 만 넣는다
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}

        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {cards.map((card) => (
            <li key={card.label} className="rounded-2xl border border-line-soft bg-white p-5">
              <span className="grid size-9 place-items-center rounded-lg bg-surface text-neutral-700">
                <DashboardIcon name={card.icon} size={17} />
              </span>
              <p className="mt-3 text-[10px] font-semibold tracking-wide text-neutral-500">
                {card.label}
              </p>
              <p className="mt-1 text-sm font-bold text-neutral">{card.value}</p>
              {card.note ? <p className="mt-1 text-[11px] text-neutral-500">{card.note}</p> : null}
            </li>
          ))}
        </ul>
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
