"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/cn";
import type { StoreProductImage } from "@/service/product/detail/productDetailPort";

type ProductGalleryProps = {
  productName: string;
  images: StoreProductImage[];
  /** 큰 사진 왼쪽 위 작은 표시 (예: EDITION 01) */
  edition: string;
};

/** 상품 사진: 큰 사진 1장 + 아래 썸네일 줄 */
export function ProductGallery({ productName, images, edition }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const shown = images.filter((image) => image.url);
  const current = shown[Math.min(index, shown.length - 1)];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line-soft bg-surface sm:aspect-square lg:aspect-[4/5]">
        {current?.url ? (
          <Image
            src={current.url}
            alt={`${productName} 사진 ${index + 1}`}
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span className="grid size-full place-items-center text-sm text-neutral-400">
            이미지 준비 중
          </span>
        )}
        <span className="absolute top-4 left-4 rounded-md bg-white px-2.5 py-1 text-[11px] font-bold tracking-wide text-neutral">
          {edition}
        </span>
        {current?.caption ? (
          <span className="absolute right-4 bottom-4 rounded-md bg-primary/90 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white">
            {current.caption.replace(/ (MAIN|DETAIL)$/, "")}
          </span>
        ) : null}
      </div>
      {shown.length > 1 ? (
        <ul className="grid grid-cols-4 gap-2 sm:gap-3" aria-label="다른 사진 보기">
          {shown.slice(0, 8).map((image, imageIndex) => (
            <li key={`${image.url}-${imageIndex}`}>
              <button
                type="button"
                onClick={() => setIndex(imageIndex)}
                aria-label={`사진 ${imageIndex + 1} 보기`}
                aria-current={imageIndex === index || undefined}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-xl border-2 bg-surface transition-colors",
                  imageIndex === index ? "border-primary" : "border-transparent hover:border-line"
                )}
              >
                {image.url ? (
                  <Image src={image.url} alt="" fill sizes="120px" className="object-cover" />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
