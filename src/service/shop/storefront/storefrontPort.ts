import type { NoticeCategory } from "@/service/shop/notice/shopNoticePort";
import type { ShopStatus } from "@/service/shop/shopPort";
import type { ApiResponse } from "@/types/response/apiResponse";
import type { PageResult } from "@/types/response/pageResult";

/**
 * 사용자가 보는 스토어(쇼핑몰) 화면 — 판매자가 스튜디오 "스토어 정보 수정"에서 바꾼 값이 그대로 보인다.
 *
 * shop-service 사용자 조회 API (로그인 없이 조회)
 * - SHOP-02 GET /api/v1/shop/{shopUuid}                    쇼핑몰 정보·고객센터 (영업·휴업만, 나머지는 404)
 *           ← 판매자 SHOP-03(정보 수정)·SHOP-11(고객센터 수정)·SHOP-04(영업/휴업)
 * - SHOP-12 GET /api/v1/shop/{shopUuid}/notices?page=&size=  공지 목록 (0부터) ← 판매자 SHOP-18~21
 * -         GET /api/v1/shop/list/{shopUuid}                 구독자 수·상품 수 (Read DB)
 *
 * (프론트 먼저) 백엔드에 사용자용 API 가 아직 없는 것
 * - 사업자 정보: GET /api/v1/shop/{shopUuid}/business-info (판매자 SHOP-05 와 같은 값 중 공개 항목만)
 *   → 응답이 없으면(404) 화면에서 "등록된 사업자 정보 없음"
 * - 배송·반품·고객센터 운영 시간: 판매자 설정의 extras (스튜디오와 같은 임시 저장소) 를 읽는다
 * - 별점, 공지 분류·조회수 → 응답에 없으면 기본값
 */

export type StorefrontShop = {
  shopUuid: string;
  shopName: string;
  shopDescription: string | null;
  shopUrl: string | null;
  shopStatus: ShopStatus;
  customerServicePhone: string | null;
  customerServiceEmail: string | null;
  shopAddress: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  createdAt: string | null;
  /** shop/list 의 구독자 수 (없으면 0, 비회원은 알 수 없어 null) */
  subscriberCount: number | null;
  productCount: number;
  /** (프론트 먼저) 별점. 백엔드에 없으면 null → 화면에서 숨긴다 */
  rating: number | null;
};

export type StorefrontNotice = {
  noticeUuid: string;
  noticeTitle: string;
  noticeContent: string;
  isPinned: boolean;
  publishedAt: string | null;
  createdAt: string;
  /** (프론트 먼저) */
  noticeCategory: NoticeCategory;
  viewCount: number;
};

/** 사업자 정보 중 사용자에게 공개하는 항목 (전자상거래법 표시 사항) */
export type StorefrontBusinessInfo = {
  businessName: string;
  representativeName: string;
  businessNumber: string;
  ecommerceLicenseNumber: string | null;
  businessAddress: string;
  /** 플랫폼 인증 완료 여부 (VERIFIED) */
  verified: boolean;
};

/** 스토어 정보 탭 (판매자 설정과 같은 값) */
export type StorefrontInfo = {
  /** 없으면 null */
  business: StorefrontBusinessInfo | null;
  shipping: {
    courier: string;
    baseFee: number;
    freeThreshold: number;
    remoteExtraFee: number;
    returnZipCode: string;
    returnAddress: string;
    returnAddressDetail: string;
  };
  /** 고객센터 운영 시간 안내 (판매자가 쓴 글 그대로) */
  customerServiceHours: string;
};

export interface StorefrontPort {
  getShop(shopUuid: string): Promise<ApiResponse<StorefrontShop>>;
  /** 사용자에게 보이는 공지만 (고정 먼저, 최신순) */
  getNotices(
    shopUuid: string,
    page: number,
    size: number
  ): Promise<ApiResponse<PageResult<StorefrontNotice>>>;
  getInfo(shopUuid: string): Promise<ApiResponse<StorefrontInfo>>;
  /** 공지 하나 (GET /api/v1/shop/{shopUuid}/notices/{noticeUuid}) */
  getNotice(shopUuid: string, noticeUuid: string): Promise<ApiResponse<StorefrontNotice>>;
}
