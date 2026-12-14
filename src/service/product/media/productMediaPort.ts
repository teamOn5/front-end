import type { MediaUploadRequest, MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 상품 파일 용도 (대표 썸네일 · 상세 컷 · 상세 설명 HTML 본문 이미지) */
export type ProductMediaPurpose = "PRODUCT_THUMBNAIL" | "PRODUCT_DETAIL" | "PRODUCT_CONTENT";

export const PRODUCT_MEDIA_PURPOSES: ProductMediaPurpose[] = [
  "PRODUCT_THUMBNAIL",
  "PRODUCT_DETAIL",
  "PRODUCT_CONTENT",
];

/** (임시 경로) /api/v1/seller/products/media/upload-url · /{uploadId}/complete — 공통 미디어 업로드 흐름 그대로 */
export interface ProductMediaPort {
  requestUploadUrl(
    request: MediaUploadRequest,
    accessToken: string | null
  ): Promise<ApiResponse<MediaUploadTicket>>;
  completeUpload(uploadId: string, accessToken: string | null): Promise<ApiResponse<UploadedMedia>>;
}
