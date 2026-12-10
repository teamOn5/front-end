import type { ShopStatus } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";

/**
 * 스토어 정보 수정 & 환경설정 (오너 전용)
 *
 * shop-service 에 있는 것 (SellerShopController, /api/v1/seller/shop/{shopUuid})
 * - GET   ""                   쇼핑몰 정보       → ShopProfile
 * - PATCH ""                   쇼핑몰 정보 수정   (shopName, shopDescription, shopUrl, shopAddress)
 *                              + (프론트 먼저) logoMediaId, bannerMediaId
 * - PATCH /operating-status    영업 / 휴업 전환
 * - GET   /business-info       사업자 정보       → ShopBusinessInfo
 * - POST  /business-info/verification-requests  사업자 인증 요청
 * - PATCH /business-info       사업자 정보 수정 (SHOP-06)
 * - GET   /customer-service    고객센터 정보 조회 (SHOP-10)
 * - PATCH /customer-service    고객센터 전화·이메일 수정
 *
 * 로고·배너 (프론트가 먼저 정한 약속. 백엔드가 이대로 맞추면 프론트는 고칠 게 없다)
 * - 파일은 공통 미디어 흐름으로 올린다 (lib/media/uploadMedia.ts → service/shop/media)
 *   POST /api/v1/seller/shops/media/upload-url → S3 PUT → POST /media/{uploadId}/complete → mediaId
 * - PATCH 쇼핑몰 정보에 logoMediaId / bannerMediaId 를 보낸다
 *   안 보냄 = 그대로, mediaId(UUID) = 그 파일로 바꾸기, 빈 문자열 "" = 지우기
 *   mediaId 는 shop-service 자기 Media 테이블의 UUID (미디어 업로드 문서 기준)
 * - ShopResponse 에 logoMediaId, logoUrl, bannerMediaId, bannerUrl 이 오면 그 값을 보여 준다
 *   (지금 백엔드 응답에는 없어서 null → 화면은 글자 로고 / 빈 배너)
 *
 * 아직 백엔드에 없는 것 → ShopSettingsExtras (가짜 저장소에만 저장)
 * - 대표 카테고리, 배송비 정책, 반품지, 고객센터 운영 시간, 정산 계좌
 */

/** shop-service ShopResponse */
export type ShopProfile = {
  shopUuid: string;
  shopName: string;
  shopDescription: string | null;
  shopUrl: string | null;
  shopStatus: ShopStatus;
  customerServicePhone: string | null;
  customerServiceEmail: string | null;
  shopAddress: string | null;
  /** (프론트 먼저) 로고·배너. 백엔드 응답에 없으면 null */
  logoMediaId: string | null;
  logoUrl: string | null;
  bannerMediaId: string | null;
  bannerUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED";

/** shop-service ShopBusinessInfoResponse */
export type ShopBusinessInfo = {
  shopUuid: string;
  businessNumber: string;
  businessName: string;
  representativeName: string;
  businessAddress: string;
  ecommerceLicenseNumber: string | null;
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  updatedAt: string;
};

/** (임시) 백엔드에 아직 없는 설정. 가짜 저장소에만 저장된다 */
export type ShopSettingsExtras = {
  /** 배너 미리보기 글씨. 파일 자체는 ShopProfile.bannerMediaId */
  banner: {
    /** 올린 파일 이름 (미리보기 아래 FILE: 표시) */
    fileName: string | null;
    /** 배너 위 작은 글씨 (예: 2025 SPRING / SUMMER COLLECTION) */
    caption: string;
  };
  categoryId: number | null;
  shipping: {
    /** 기본 배송비 (원) */
    baseFee: number;
    /** 이 금액 이상이면 무료배송 (원) */
    freeThreshold: number;
    /** 제주·도서산간 추가 운임 (원) */
    remoteExtraFee: number;
    courier: string;
    returnZipCode: string;
    returnAddress: string;
    returnAddressDetail: string;
  };
  /** 고객센터 운영 시간 안내 */
  customerServiceHours: string;
  /** 정산 계좌 (화면 표시만. 변경은 본인인증 후 별도 절차) */
  settlementAccount: {
    bankName: string;
    maskedNumber: string;
    holderName: string;
    nameVerified: boolean;
  };
};

export type ShopSettings = {
  profile: ShopProfile;
  /** 사업자 정보가 아직 없으면 null */
  businessInfo: ShopBusinessInfo | null;
  extras: ShopSettingsExtras;
};

/** PATCH 쇼핑몰 정보. 안 보낸 값(undefined)은 그대로, 빈 문자열은 값 비우기 */
export type ShopUpdateBody = {
  shopName?: string;
  shopDescription?: string;
  shopUrl?: string;
  shopAddress?: string;
  /** 안 보냄 = 그대로, mediaId(UUID) = 바꾸기, 빈 문자열 = 지우기 (다른 글자 필드와 같은 약속) */
  logoMediaId?: string;
  bannerMediaId?: string;
};

/** PATCH 에서 "이미지 지우기" 를 뜻하는 값 */
export const CLEAR_MEDIA_ID = "";

/** PATCH 사업자 정보 (shop-service ShopBusinessInfoUpdateRequest). 파일 mediaId: null = 그대로, "" = 지우기 */
export type ShopBusinessInfoBody = {
  businessNumber: string;
  businessName: string;
  representativeName: string;
  businessAddress: string;
  ecommerceLicenseNumber: string | null;
  businessCertificateMediaId: string | null;
  salesLicenseMediaId: string | null;
};

export type ShopCustomerService = Pick<
  ShopProfile,
  "customerServicePhone" | "customerServiceEmail"
>;

export type ShopCustomerServiceBody = {
  customerServicePhone?: string;
  customerServiceEmail?: string;
};

/** 영업 / 휴업만 판매자가 바꿀 수 있다 (심사 대기·운영 정지는 관리자) */
export type OperatingStatus = Extract<ShopStatus, "ACTIVE" | "INACTIVE">;

export type ShopSettingsRequest = {
  shopUuid: string;
  /** 로그인 토큰. 게이트웨이가 이걸로 X-User-UUID 를 붙인다. 가짜 모드에서는 없어도 된다 */
  accessToken: string | null;
};

export interface ShopSettingsPort {
  getSettings(request: ShopSettingsRequest): Promise<ApiResponse<ShopSettings>>;
  updateShop(request: ShopSettingsRequest, body: ShopUpdateBody): Promise<ApiResponse<ShopProfile>>;
  changeOperatingStatus(
    request: ShopSettingsRequest,
    shopStatus: OperatingStatus
  ): Promise<ApiResponse<ShopProfile>>;
  updateCustomerService(
    request: ShopSettingsRequest,
    body: ShopCustomerServiceBody
  ): Promise<ApiResponse<Pick<ShopProfile, "customerServicePhone" | "customerServiceEmail">>>;
  requestVerification(request: ShopSettingsRequest): Promise<ApiResponse<ShopBusinessInfo>>;
  updateBusinessInfo(
    request: ShopSettingsRequest,
    body: ShopBusinessInfoBody
  ): Promise<ApiResponse<ShopBusinessInfo>>;
  getCustomerService(request: ShopSettingsRequest): Promise<ApiResponse<ShopCustomerService>>;
  /** (임시) 백엔드 없음 → 가짜 저장소 */
  saveExtras(
    request: ShopSettingsRequest,
    extras: ShopSettingsExtras
  ): Promise<ApiResponse<ShopSettingsExtras>>;
}
