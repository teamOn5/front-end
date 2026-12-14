/**
 * 비회원이 회원 전용 화면 · 기능에 들어왔을 때 보내는 로그인 주소와 안내 문구.
 * 로그인 화면은 required=1 이면 "로그인이 필요합니다 / ○○ 기능은 로그인 후 이용하실 수 있습니다" 창을 띄운다.
 * 브라우저 · 서버 어디서나 쓴다 (서버 전용 코드를 넣지 않는다).
 */

/** 돌아갈 주소 앞부분 → 기능 이름 (긴 것부터 맞춘다) */
const FEATURE_BY_PATH: { prefix: string; label: string }[] = [
  { prefix: "/mypage/orders", label: "주문 · 배송 조회" },
  { prefix: "/mypage/coupons", label: "쿠폰함" },
  { prefix: "/mypage/inquiries", label: "1:1 문의" },
  { prefix: "/mypage/notifications", label: "알림" },
  { prefix: "/mypage/subscriptions", label: "구독" },
  { prefix: "/mypage/addresses", label: "배송지 관리" },
  { prefix: "/mypage/profile", label: "개인정보 수정" },
  { prefix: "/mypage", label: "마이페이지" },
  { prefix: "/cart", label: "장바구니" },
  { prefix: "/checkout", label: "주문 · 결제" },
  { prefix: "/lives", label: "라이브 시청" },
  { prefix: "/shorts", label: "숏폼" },
  { prefix: "/shops", label: "쇼핑몰 구독 · 쿠폰" },
  { prefix: "/products", label: "상품 구매" },
  { prefix: "/seller", label: "입점 신청" },
  { prefix: "/studio", label: "판매자 스튜디오" },
  { prefix: "/admin", label: "관리자" },
];

/** 돌아갈 주소로 기능 이름을 고른다 (모르면 "이" 기능) */
export function loginRequiredFeature(callbackPath: string | null | undefined): string | null {
  if (!callbackPath) return null;
  const path = callbackPath.split(/[?#]/)[0];
  const found = FEATURE_BY_PATH.find(
    (item) => path === item.prefix || path.startsWith(`${item.prefix}/`)
  );
  return found?.label ?? null;
}

export function loginRequiredMessage(feature: string | null) {
  return feature
    ? `${feature} 기능은 로그인 후 이용하실 수 있습니다.`
    : "이 기능은 로그인 후 이용하실 수 있습니다.";
}

/** 그냥 로그인 주소 (안내 창 없이). 이미 "로그인이 필요합니다" 창을 보여 준 뒤 이동할 때 쓴다 */
export function loginHref(callbackPath: string) {
  return `/login?${new URLSearchParams({ callbackUrl: callbackPath }).toString()}`;
}

/** 일반 회원이 판매자 화면에 들어왔을 때 보내는 곳. 로그인 화면(판매자 탭)에 안내가 뜬다 */
export function sellerOnlyHref(callbackPath: string) {
  const params = new URLSearchParams({ callbackUrl: callbackPath, type: "seller", denied: "1" });
  return `/login?${params.toString()}`;
}

/**
 * 로그인이 필요한 곳에서 보내는 로그인 주소.
 * 로그인하면 callbackPath 로 돌아오고, 로그인 화면에는 "로그인이 필요합니다" 안내가 뜬다.
 * type=seller 면 판매자 탭으로 연다.
 */
export function loginRequiredHref(callbackPath: string, options: { seller?: boolean } = {}) {
  const params = new URLSearchParams({ callbackUrl: callbackPath, required: "1" });
  if (options.seller) params.set("type", "seller");
  return `/login?${params.toString()}`;
}
