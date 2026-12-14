import { unsplash } from "@/service/search/searchMockUtils";

import { MOCK_USER_ACCOUNT_UUID } from "../profileData";
import type { MyAccountProfile, RecentView } from "./meProfilePort";

/** 가짜 모드 인증번호 (문자·메일을 보내지 않는다) */
export const MOCK_VERIFICATION_CODE = "123456";
export const MOCK_EMAIL_SECURITY_CODE = "12345678";

/** 탈퇴 안내에 보여 주는 보유 마일리지 (가짜) */
export const MOCK_MILEAGE_POINT = 14250;

/** 이미 쓰고 있는 닉네임 (가짜 중복 확인용) */
export const MOCK_TAKEN_NICKNAMES = ["라이브픽", "관리자", "livepick"];

/** 마이페이지 가짜 사용자 (디자인 예시 그대로) */
export function mockMyAccountProfile(
  accountUuid: string = MOCK_USER_ACCOUNT_UUID
): MyAccountProfile {
  return {
    accountUuid,
    nickname: "네온블루웨이브",
    displayName: "이은호",
    imageUrl: unsplash("1664187284276-2f3254cdc7dc", 400),
    gradeLabel: "USER",
    contact: "010-8832-7210",
    loginId: "user_neon_99",
    email: "wave_neon@kakao.com",
    joinedAt: "2024-03-12T10:00:00+09:00",
    socialProvider: "KAKAO",
    identityVerified: true,
    updatedAt: "2024-01-15T10:00:00+09:00",
  };
}

/** 최근 본 콘텐츠 (가짜). 시간은 지금 기준으로 만든다 */
export function mockRecentViews(now: number): RecentView[] {
  const ago = (minutes: number) => new Date(now - minutes * 60 * 1000).toISOString();
  return [
    {
      id: "short-901",
      type: "SHORTFORM",
      title: "트렌치코트 데일리 코디",
      thumbnailUrl: unsplash("1490481651871-ab68de25d43d", 600),
      href: "/shorts",
      durationSec: 38,
      viewCount: 142000,
      price: null,
      viewedAt: ago(90),
    },
    {
      id: "short-902",
      type: "SHORTFORM",
      title: "홈카페 라떼아트 클래스",
      thumbnailUrl: unsplash("1584273143981-41c073dfe8f8", 600),
      href: "/shorts",
      durationSec: 54,
      viewCount: 89000,
      price: null,
      viewedAt: ago(300),
    },
    {
      id: "product-301",
      type: "PRODUCT",
      title: "노이즈캔슬링 무선 헤드폰",
      thumbnailUrl: unsplash("1546213290-e1b492ab3eee", 600),
      href: "/products/product-301",
      durationSec: null,
      viewCount: null,
      price: 329000,
      viewedAt: ago(60 * 26),
    },
    {
      id: "product-302",
      type: "PRODUCT",
      title: "27인치 4K 모니터",
      thumbnailUrl: unsplash("1603400521630-9f2de124b33b", 600),
      href: "/products/product-302",
      durationSec: null,
      viewCount: null,
      price: 178000,
      viewedAt: ago(60 * 29),
    },
    {
      id: "short-903",
      type: "SHORTFORM",
      title: "드라이플라워 인테리어",
      thumbnailUrl: unsplash("1602293589930-45aad59ba3ab", 600),
      href: "/shorts",
      durationSec: 45,
      viewCount: 215000,
      price: null,
      viewedAt: ago(60 * 24 * 3),
    },
    {
      id: "product-303",
      type: "PRODUCT",
      title: "스테인리스 텀블러",
      thumbnailUrl: unsplash("1592343516109-362f7bd871aa", 600),
      href: "/products/product-303",
      durationSec: null,
      viewCount: null,
      price: 41000,
      viewedAt: ago(60 * 24 * 4),
    },
  ];
}
