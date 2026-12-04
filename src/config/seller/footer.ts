import type { PolicyLink } from "@/types/policy";

import { sellerPolicies } from "./policies";

/** 판매자 푸터 링크 (누르면 모달) */
export const sellerFooterLinks: PolicyLink[] = [
  { label: "이용약관", policy: sellerPolicies.terms },
  { label: "개인정보처리방침", policy: sellerPolicies.privacy },
  { label: "입점 및 제휴 문의", policy: sellerPolicies.partnership },
  { label: "파트너 지원센터", policy: sellerPolicies.support },
];

/** 디자인 문구 그대로 (가짜 값) */
export const sellerFooterInfo = {
  tagline: "커머스 크리에이터 & 오너 파트너 포털",
  company:
    "(주)라이브픽 | 사업자등록번호: 104-86-39281 | 통신판매업신고: 2024-서울강남-01928 | 호스팅서비스 제공자: LivePick Cloud Systems",
  copyright: "© 2025 LIVE PICK Studio. All rights reserved.",
};

export const partnerCenter = {
  label: "파트너 전용 고객센터",
  phone: "1588-0000",
  hours: "평일 09:00 ~ 18:00 (점심시간 12:00~13:00)",
};
