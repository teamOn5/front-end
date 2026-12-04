/**
 * 푸터 모달 문구. 지금은 가짜 문구이고, 실제 약관이 나오면 이 파일만 바꾼다.
 */
export type PolicyKey = "terms" | "privacy" | "partnership" | "support";

export type Policy = {
  title: string;
  sections: { heading: string; body: string }[];
};

export const policies: Record<PolicyKey, Policy> = {
  terms: {
    title: "이용약관",
    sections: [
      {
        heading: "제1조 (목적)",
        body: '이 약관은 LIVE PICK(이하 "회사")이 제공하는 라이브 커머스 서비스의 이용 조건과 절차, 회사와 회원의 권리·의무를 정합니다.',
      },
      {
        heading: "제2조 (정의)",
        body: '"회원"이란 이 약관에 동의하고 회사와 이용 계약을 맺은 사람을 말합니다. "판매자"란 입점 심사를 통과해 쇼핑몰을 운영하는 회원을 말합니다.',
      },
      {
        heading: "제3조 (약관의 효력)",
        body: "이 약관은 서비스 화면에 게시하여 공지하며, 회원이 동의한 때부터 효력이 생깁니다.",
      },
    ],
  },
  privacy: {
    title: "개인정보처리방침",
    sections: [
      {
        heading: "1. 수집하는 개인정보",
        body: "회원가입 시 아이디, 비밀번호, 이름, 휴대폰 번호, 이메일을 수집합니다. 주문 시 배송지 정보를 수집합니다.",
      },
      {
        heading: "2. 이용 목적",
        body: "회원 관리, 주문·배송 처리, 고객 문의 응대, 서비스 개선에 이용합니다.",
      },
      {
        heading: "3. 보관 기간",
        body: "회원 탈퇴 시 바로 파기합니다. 단, 관계 법령에 따라 보관해야 하는 정보는 정해진 기간 동안 보관합니다.",
      },
    ],
  },
  partnership: {
    title: "입점 제휴 문의",
    sections: [
      {
        heading: "입점 안내",
        body: "LIVE PICK 에 쇼핑몰을 열고 라이브 방송으로 판매하고 싶은 판매자는 입점 신청서를 작성해 주세요. 심사 후 결과를 알려 드립니다.",
      },
      {
        heading: "제휴 문의",
        body: "마케팅·콘텐츠 제휴는 partner@livepick.example 로 보내 주세요.",
      },
    ],
  },
  support: {
    title: "고객지원센터",
    sections: [
      {
        heading: "전화 상담",
        body: "1588-0000 · 운영시간 09:00 ~ 18:00 (주말·공휴일 휴무)",
      },
      {
        heading: "1:1 문의",
        body: "로그인 후 마이페이지 > 문의 내역에서 1:1 문의를 남기면 답변을 받을 수 있습니다.",
      },
    ],
  },
};
