import type { ShopCategoryOption } from "./shopApplyPort";

/** 취급 카테고리 가짜 선택지 (디자인 그대로). 나중에 category-service 대분류로 바뀐다 */
export const mockShopCategoryOptions: ShopCategoryOption[] = [
  { categoryId: 1, name: "패션/의류" },
  { categoryId: 2, name: "뷰티/스킨케어" },
  { categoryId: 3, name: "디지털/가전" },
  { categoryId: 4, name: "리빙/홈데코" },
];

/** 이미 쓰는 쇼핑몰 주소 (가짜 모드 중복 확인용) */
export const mockTakenShopUrls = ["livepick", "admin", "studio", "atelier-botanica"];

/**
 * 가짜 모드 초대코드
 * - 형식(LIVE-영문-숫자4)이 맞으면 참여 성공
 * - LIVE-FULL-0000: 쇼핑몰 인원이 가득 참
 * - 내가 이미 속한 쇼핑몰 코드: 이미 참여 중
 */
export const mockInvitation = {
  fullCode: "LIVE-FULL-0000",
  joinedCodes: { "LIVE-MONO-8829": "모노 아카이브", "LIVE-NOUV-2048": "누벨 오브제" } as Record<
    string,
    string
  >,
  joinedShop: { shopUuid: "node-living-lab", shopName: "노드 리빙랩" },
};

export const INVITATION_CODE_PATTERN = /^LIVE-[A-Z0-9]{2,12}-\d{4}$/;
