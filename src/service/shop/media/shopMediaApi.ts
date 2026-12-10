import type { MediaUploadTicket, UploadedMedia } from "@/lib/media/mediaTypes";
import { gatewayClient } from "@/service/gatewayClient";

import type { ShopMediaPort } from "./shopMediaPort";

const MEDIA_PATH = "/api/v1/seller/shops/media";

const auth = (accessToken: string | null) =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

/**
 * 화면 쪽 용도 이름 → shop-service MediaPurpose
 * (SHOP_LOGO · SHOP_BANNER · BUSINESS_CERTIFICATE · SALES_LICENSE 네 가지만 받는다)
 */
const PURPOSE: Record<string, string | null> = {
  SHOP_LOGO: "SHOP_LOGO",
  SHOP_BANNER: "SHOP_BANNER",
  BUSINESS_LICENSE: "BUSINESS_CERTIFICATE",
  ECOMMERCE_LICENSE: "SALES_LICENSE",
  // 공지 배너는 shop-service 에 아직 없다
  SHOP_NOTICE_BANNER: null,
};

/** 진짜 shop-service 파일 업로드 (POST /api/v1/seller/shops/media/upload-url · /{uploadId}/complete) */
export const shopMediaApi: ShopMediaPort = {
  async requestUploadUrl(request, accessToken) {
    const purpose = PURPOSE[request.purpose] ?? null;
    if (!purpose) {
      return {
        status: 400,
        code: "CLIENT4000",
        message: "이 파일은 아직 서버에 올릴 수 없어요. (백엔드 준비 중)",
        data: null,
        errors: null,
      };
    }
    return gatewayClient.post<MediaUploadTicket>(
      `${MEDIA_PATH}/upload-url`,
      { ...request, purpose },
      { headers: auth(accessToken) }
    );
  },
  completeUpload(uploadId, accessToken) {
    return gatewayClient.post<UploadedMedia>(
      `${MEDIA_PATH}/${encodeURIComponent(uploadId)}/complete`,
      {},
      { headers: auth(accessToken) }
    );
  },
};
