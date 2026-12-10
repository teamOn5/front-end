import { loginRequiredHref } from "@/config/auth/loginRequired";

/**
 * 사용자 스토어(쇼핑몰) 화면 주소. 검색 결과의 쇼핑몰 카드가 /shops/{shopUuid} 로 온다.
 * 브라우저·서버 어디서나 쓴다 (서버 전용 코드를 넣지 않는다).
 */
export function shopHref(shopUuid: string, tab: ShopTabKey = "home") {
  const base = `/shops/${encodeURIComponent(shopUuid)}`;
  const tabPath = SHOP_TABS.find((item) => item.key === tab)?.path ?? "";
  return `${base}${tabPath}`;
}

export type ShopTabKey = "home" | "lives" | "products" | "shorts" | "notices" | "info";

/** 디자인 탭 순서 그대로: 홈 · 라이브 · 전체 상품 · 숏폼 · 공지사항 · 스토어 정보 */
export const SHOP_TABS: { key: ShopTabKey; label: string; path: string }[] = [
  { key: "home", label: "홈", path: "" },
  { key: "lives", label: "라이브", path: "/lives" },
  { key: "products", label: "전체 상품", path: "/products" },
  { key: "shorts", label: "숏폼", path: "/shorts" },
  { key: "notices", label: "공지사항", path: "/notices" },
  { key: "info", label: "스토어 정보", path: "/info" },
];

/** 비회원이 구독·쿠폰을 누르면 보내는 로그인 주소 (로그인 후 이 화면으로 돌아온다) */
export function shopLoginHref(returnPath: string) {
  return loginRequiredHref(returnPath);
}
