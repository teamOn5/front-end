"use client";

import Link from "next/link";

import { ImageUploadBox } from "@/components/seller/common/ImageUploadBox";
import { studioCardClass } from "@/components/seller/common/studioUi";
import { cn } from "@/lib/cn";
import { PRODUCT_LIMITS, type DraftImage } from "@/lib/seller/productRules";
import type { ShopRole } from "@/service/shop/shopPort";

import { ProductImageList } from "./ProductImageList";
import { productMediaOptions } from "./productMedia";

export type ProductShippingInfo = {
  courier: string;
  /** 예: 무료배송 (스토어 프로모션) */
  feeLabel: string;
  leadTime: string;
  returnFee: number;
};

type ProductEditSidebarProps = {
  shopUuid: string;
  role: ShopRole;
  thumbnail: DraftImage | null;
  thumbnailCaption: string;
  onThumbnail: (value: DraftImage | null) => void;
  detailImages: DraftImage[];
  detailCaptions: string[];
  onDetailImages: (images: DraftImage[]) => void;
  shipping: ProductShippingInfo;
  onMessage: (tone: "success" | "error" | "info", text: string) => void;
  thumbnailError?: string;
};

/** 상품 수정 오른쪽: MEDIA · LOGISTICS · 라이브 스튜디오 */
export function ProductEditSidebar({
  shopUuid,
  role,
  thumbnail,
  thumbnailCaption,
  onThumbnail,
  detailImages,
  detailCaptions,
  onDetailImages,
  shipping,
  onMessage,
  thumbnailError,
}: ProductEditSidebarProps) {
  const settingsHref = `/studio/${encodeURIComponent(shopUuid)}/settings#shipping`;
  return (
    <aside className="flex flex-col gap-5 sm:gap-6" aria-label="이미지와 배송 정보">
      <section aria-labelledby="edit-media" className={cn(studioCardClass, "p-5")}>
        <header className="mb-4 flex items-center justify-between gap-2">
          <h2 id="edit-media" className="text-xs font-bold text-neutral">
            MEDIA <span className="font-medium text-neutral-500">· 등록 이미지 관리</span>
          </h2>
          <span className="text-[10px] text-neutral-400">권장 1:1 비율</span>
        </header>

        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-neutral">대표 썸네일 이미지</span>
          <span className="font-mono text-neutral-400">2,400 × 2,400 px</span>
        </div>
        <div className="relative">
          <ImageUploadBox
            id="edit-thumb"
            value={thumbnail}
            onChange={onThumbnail}
            title={
              <>
                이미지를 드래그하거나{" "}
                <span className="font-semibold text-secondary underline">파일 찾기</span>
              </>
            }
            guide="JPG · PNG · WEBP, 최대 10MB"
            invalid={Boolean(thumbnailError)}
            className="[&>label]:aspect-square"
            {...productMediaOptions(shopUuid, "PRODUCT_THUMBNAIL")}
          />
          {thumbnail && thumbnailCaption ? (
            <span className="pointer-events-none absolute bottom-11 left-3 rounded bg-black/75 px-2 py-1 text-[10px] font-semibold tracking-wide text-white">
              {thumbnailCaption}
            </span>
          ) : null}
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px]">
          <span className="truncate font-mono text-neutral-400">
            {thumbnail ? `${thumbnail.mediaId.slice(0, 18)}…` : "이미지 없음"}
          </span>
          <button
            type="button"
            onClick={() =>
              onMessage(
                "info",
                "크롭 편집은 이미지 편집 도구가 연결되면 사용할 수 있어요. 지금은 원본 비율로 저장돼요."
              )
            }
            className="shrink-0 font-semibold text-neutral hover:text-secondary"
          >
            크롭 재설정
          </button>
        </div>

        <div className="mt-5 mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-neutral">상세 질감 / 라벨 컷</span>
          <span className="text-neutral-400">디테일 프리뷰 {detailImages.length}</span>
        </div>
        <ProductImageList
          id="edit-detail"
          images={detailImages}
          onChange={onDetailImages}
          max={PRODUCT_LIMITS.detailImageMax}
          media={productMediaOptions(shopUuid, "PRODUCT_DETAIL")}
          layout="stack"
          captions={detailCaptions}
          title="추가 상세 컷 업로드"
          guide="최대 10개 (개당 20MB 이하 PNG, WEBP)"
        />
      </section>

      <section aria-labelledby="edit-logistics" className={cn(studioCardClass, "p-5")}>
        <h2 id="edit-logistics" className="mb-4 text-xs font-bold text-neutral">
          LOGISTICS <span className="font-medium text-neutral-500">· 배송 및 출고 정책</span>
        </h2>
        <dl className="divide-y divide-line-soft text-xs">
          {[
            ["기본 택배사", shipping.courier, "font-semibold text-neutral"],
            ["기본 배송비", shipping.feeLabel, "font-semibold text-secondary"],
            ["출고 리드타임", shipping.leadTime, "font-semibold text-neutral"],
            [
              "반품 배송비 (편도)",
              `₩${shipping.returnFee.toLocaleString("ko-KR")}`,
              "font-mono font-semibold text-neutral",
            ],
          ].map(([label, value, className]) => (
            <div key={label} className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-neutral-500">{label}</dt>
              <dd className={cn("text-right", className)}>{value}</dd>
            </div>
          ))}
        </dl>
        {role === "OWNER" ? (
          <Link
            href={settingsHref}
            className="mt-3 block rounded-lg bg-surface py-2.5 text-center text-xs font-semibold text-neutral-700 hover:bg-tertiary"
          >
            배송 정책 변경
          </Link>
        ) : (
          <p className="mt-3 rounded-lg bg-surface py-2.5 text-center text-[11px] text-neutral-500">
            배송 정책은 오너만 바꿀 수 있어요
          </p>
        )}
      </section>

      <section
        aria-labelledby="edit-live"
        className="rounded-2xl border border-secondary/40 bg-tertiary/40 p-5"
      >
        <header className="mb-2 flex items-center justify-between">
          <h2 id="edit-live" className="flex items-center gap-1.5 text-xs font-bold text-neutral">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            라이브 스튜디오 프롬프터 연동
          </h2>
          <span className="font-mono text-[10px] text-secondary">SYNC ON</span>
        </header>
        {/* (임시) live-service 연동 전 가짜 안내 */}
        <p className="text-xs leading-relaxed text-neutral-700">
          이 상품은 금일 오후 8시 <strong>&apos;2025 스프링 럭셔리 실루엣&apos;</strong> 라이브
          큐시트의 2번 메인 피처 상품으로 사전 배정되어 있습니다.
        </p>
        <p className="mt-3 flex items-center justify-between rounded-lg border border-line-soft bg-white px-3 py-2 text-[11px] text-neutral-500">
          방송 전용 특별 쿠폰 링크
          <span className="rounded bg-tertiary px-2 py-1 font-mono font-semibold text-primary">
            LIVE-11-OFF
          </span>
        </p>
      </section>
    </aside>
  );
}
