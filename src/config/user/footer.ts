import type { PolicyLink } from "@/types/policy";

import { policies } from "./policies";

/** 푸터 오른쪽 링크. 누르면 모달로 연다. */
export const footerLinks: PolicyLink[] = [
  { label: "이용약관", policy: policies.terms },
  { label: "개인정보처리방침", policy: policies.privacy },
  { label: "입점 제휴 문의", policy: policies.partnership },
  { label: "고객지원센터", policy: policies.support },
];

/** 회사 정보 (디자인 문구 그대로, 가짜 값) */
export const companyInfo = {
  headline: "(주)라이브픽 코리아 | 대표이사: 팀 하이퍼스케일",
  registration: "사업자 등록번호: 120-88-00000 | 통신판매업신고: 제2024-서울강남-0000호",
  address: "주소: 서울특별시 강남구 테헤란로 152 강남파이낸스센터 18층",
  copyright: "© 2024 LIVE PICK Inc. All rights reserved.",
};

export const customerCenter = {
  label: "CUSTOMER CENTER",
  phone: "1588-0000",
  hours: "운영시간 09:00 ~ 18:00 (주말·공휴일 휴무)",
};
