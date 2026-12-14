import Image from "@/components/shared/media/AppImage";

type ProductGalleryProps = {
  productName: string;
  /** product-service 대표 이미지 (representativeImage) */
  imageUrl: string | null;
  /** 큰 사진 왼쪽 위 작은 표시 (예: EDITION 01) */
  edition: string;
};

/** 상품 대표 이미지 1장 (상세 이미지는 아래 PRODUCT DETAIL 에서 보여 준다) */
export function ProductGallery({ productName, imageUrl, edition }: ProductGalleryProps) {
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line-soft bg-surface sm:aspect-square lg:aspect-[4/5] lg:self-start">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={`${productName} 대표 이미지`}
          fill
          preload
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
    </div>
  );
}
