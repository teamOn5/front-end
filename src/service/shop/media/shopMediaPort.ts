import type { MediaUploadRequest, MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import type { ApiResponse } from "@/types/response/apiResponse";

/** 쇼핑몰 파일 용도 (로고·배너·사업자 서류·공지 배너) */
export type ShopMediaPurpose =
  "SHOP_LOGO" | "SHOP_BANNER" | "BUSINESS_LICENSE" | "ECOMMERCE_LICENSE" | "SHOP_NOTICE_BANNER";

/** shop-service 파일 업로드 (SHOP-04 /api/v1/seller/shops/media) */
export interface ShopMediaPort {
  requestUploadUrl(
    request: MediaUploadRequest,
    accessToken: string | null
  ): Promise<ApiResponse<MediaUploadTicket>>;
  completeUpload(uploadId: string, accessToken: string | null): Promise<ApiResponse<UploadedMedia>>;
}
