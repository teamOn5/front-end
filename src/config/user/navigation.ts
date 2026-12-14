/** 유저 사이드바 MENU (디자인 순서 그대로). CATEGORIES 는 category 서비스에서 받는다. */
export type UserMenuItem = {
  label: string;
  href: string;
  /** 라이브 메뉴 오른쪽 "● LIVE" 배지 */
  liveBadge?: boolean;
};

export const userMenu: UserMenuItem[] = [
  { label: "홈", href: "/" },
  { label: "라이브", href: "/lives", liveBadge: true },
  { label: "쇼츠", href: "/shorts" },
  { label: "상품 전체", href: "/products" },
];

/** 카테고리를 누르면 상품 목록에서 그 카테고리만 보여 준다 */
export function categoryHref(categoryUuid: string | undefined) {
  return categoryUuid ? `/products?category=${encodeURIComponent(categoryUuid)}` : "/products";
}

/** 헤더 오른쪽 이동 주소 */
export const userHeaderLinks = {
  search: "/search",
  notifications: "/mypage/notifications",
  cart: "/cart",
  mypage: "/mypage",
} as const;

/** 로그인 전 헤더 링크 (A팀원 화면) */
export const userAuthLinks = [
  { label: "로그인", href: "/login" },
  { label: "회원가입", href: "/signup" },
  { label: "아이디찾기", href: "/find-id" },
  { label: "비밀번호찾기", href: "/find-password" },
] as const;
