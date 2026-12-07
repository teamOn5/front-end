import {
  completeProductMediaUploadAction,
  requestProductMediaUploadAction,
} from "@/app/(seller)/studio/[shopUuid]/products/actions";
import type { MediaRule } from "@/lib/media/mediaTypes";
import type { MediaUploadOptions } from "@/lib/media/useMediaUpload";
import type { ProductMediaPurpose } from "@/service/product/media/productMediaPort";

/** 파일 규칙 (디자인 안내 문구 기준. 최종 확인은 백엔드) */
export const PRODUCT_MEDIA_RULES: Record<ProductMediaPurpose, MediaRule> = {
  PRODUCT_THUMBNAIL: { accept: ["image/jpeg", "image/png", "image/webp"], maxMb: 10 },
  PRODUCT_DETAIL: { accept: ["image/jpeg", "image/png", "image/webp"], maxMb: 20 },
  PRODUCT_CONTENT: { accept: ["image/jpeg", "image/png", "image/webp"], maxMb: 10 },
};

/** 상품 이미지 업로드 설정 (공통 미디어 업로드 + product-service 서버 액션) */
export function productMediaOptions(
  shopUuid: string,
  purpose: ProductMediaPurpose
): MediaUploadOptions {
  return {
    purpose,
    rule: PRODUCT_MEDIA_RULES[purpose],
    requestUploadUrl: (request) => requestProductMediaUploadAction(shopUuid, request),
    completeUpload: (uploadId) => completeProductMediaUploadAction(shopUuid, uploadId),
  };
}

/** 원 단위 표시 */
export const won = (value: number) => `₩${value.toLocaleString("ko-KR")}`;
