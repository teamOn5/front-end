import { policies } from "@/config/user/policies";
import type { Policy, PolicyLink } from "@/types/policy";

/** 로그인 · 회원가입 화면 푸터 (디자인 문구 그대로, 가짜 값) */
const ecommerceGuide: Policy = {
  title: "전자상거래 안내",
  sections: [
    {
      heading: "통신판매중개자 고지",
      body: "LivePick은 통신판매중개자로서 개별 판매자가 제공하는 상품 정보 및 거래에 대해 책임을 지지 않습니다.",
    },
    {
      heading: "분쟁 처리",
      body: "거래 분쟁이 생기면 고객센터(1588-0000)로 접수해 주세요. 판매자와 구매자 사이 조정을 돕습니다.",
    },
  ],
};

export const authFooterLinks: PolicyLink[] = [
  { label: "이용약관", policy: policies.terms },
  { label: "개인정보처리방침", policy: policies.privacy },
  { label: "전자상거래 안내", policy: ecommerceGuide },
  { label: "고객센터", policy: policies.support },
];

export const authCompanyInfo = {
  registration:
    "(주)라이브픽 코퍼레이션 | 대표이사: 김라이브 | 사업자등록번호: 120-88-00000 | 통신판매업신고: 2024-서울강남-0000",
  address:
    "서울특별시 강남구 테헤란로 123 라이브픽 타워 8층 | 고객센터: 1588-0000 (평일 09:00 - 18:00)",
  notice:
    "LivePick은 통신판매중개자로서 개별 판매자가 제공하는 상품 정보 및 거래에 대해 책임을 지지 않습니다.",
  copyright: "© 2024 LIVEPICK Inc. All rights reserved.",
};

export const supportPolicy = policies.support;
