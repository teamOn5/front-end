import { policies } from "@/config/user/policies";
import type { SignUpRole } from "@/service/auth/authPort";
import type { Policy } from "@/types/policy";

/** 회원가입 약관 항목 (디자인 문구 그대로. 본문은 가짜 문구 — 실제 약관이 나오면 여기만 바꾼다) */
export type SignupTerm = {
  id: string;
  required: boolean;
  label: string;
  /** 오른쪽 링크 문구 (전문보기 > / 연령 확인) */
  action: string;
  policy: Policy | null;
};

const ecommerceTerms: Policy = {
  title: "전자금융거래 이용약관",
  sections: [
    {
      heading: "제1조 (목적)",
      body: "이 약관은 회원이 LivePick 의 전자금융거래 서비스를 이용할 때 회사와 회원 사이의 권리·의무를 정합니다.",
    },
    {
      heading: "제2조 (거래 내용 확인)",
      body: "회원은 마이페이지에서 결제·환불 등 전자금융거래 내용을 언제든지 확인할 수 있습니다.",
    },
  ],
};

const ageCheck: Policy = {
  title: "만 14세 이상 이용자 확인",
  sections: [
    {
      heading: "연령 확인",
      body: "LivePick 은 만 14세 이상만 가입할 수 있습니다. 만 14세 미만은 법정대리인 동의 절차가 준비되면 가입할 수 있습니다.",
    },
  ],
};

const sellerTerms: Policy = {
  title: "판매자 입점 및 서비스 이용약관",
  sections: [
    {
      heading: "제1조 (판매자 계정)",
      body: "판매자 계정은 가입 후 입점 신청(사업자 정보·증빙 서류)과 심사 승인을 거쳐야 상품 판매와 라이브 방송을 할 수 있습니다.",
    },
    {
      heading: "제2조 (판매자의 의무)",
      body: "판매자는 상품 정보와 거래 조건을 정확히 알리고, 전자상거래 관련 법령과 라이브 방송 운영 정책을 지켜야 합니다.",
    },
  ],
};

const marketing: Policy = {
  title: "마케팅 정보 수신 및 라이브 방송 알림 동의 (선택)",
  sections: [
    {
      heading: "수신 내용",
      body: "신규 라이브 방송 알림, 쿠폰·기획전 소식을 SMS/알림톡, 이메일, 앱 푸시로 보내 드립니다. 동의하지 않아도 가입할 수 있습니다.",
    },
    {
      heading: "철회",
      body: "마이페이지 > 알림 설정에서 언제든지 수신 동의를 철회할 수 있습니다.",
    },
  ],
};

const baseTerms: SignupTerm[] = [
  {
    id: "service",
    required: true,
    label: "LivePick 서비스 이용약관 동의",
    action: "전문보기",
    policy: policies.terms,
  },
  {
    id: "privacy",
    required: true,
    label: "개인정보 수집 및 이용 동의",
    action: "전문보기",
    policy: policies.privacy,
  },
  {
    id: "finance",
    required: true,
    label: "전자금융거래 이용약관 동의",
    action: "전문보기",
    policy: ecommerceTerms,
  },
  {
    id: "age",
    required: true,
    label: "만 14세 이상 이용자 확인",
    action: "연령 확인",
    policy: ageCheck,
  },
];

const sellerOnlyTerm: SignupTerm = {
  id: "seller",
  required: true,
  label: "판매자 입점 및 서비스 이용약관 동의",
  action: "전문보기",
  policy: sellerTerms,
};

export const marketingTerm: SignupTerm = {
  id: "marketing",
  required: false,
  label: "마케팅 정보 수신 및 라이브 방송 알림 동의",
  action: "전문보기",
  policy: marketing,
};

/** 필수 약관 목록 — 셀러 가입은 판매자 약관이 하나 더 붙는다 */
export function requiredTermsFor(role: SignUpRole): SignupTerm[] {
  return role === "SELLER" ? [...baseTerms, sellerOnlyTerm] : baseTerms;
}

export const marketingChannels = [
  { id: "sms", label: "SMS / 알림톡" },
  { id: "email", label: "이메일" },
  { id: "push", label: "앱 푸시 (야간 알림 포함)" },
] as const;

export type MarketingChannel = (typeof marketingChannels)[number]["id"];
