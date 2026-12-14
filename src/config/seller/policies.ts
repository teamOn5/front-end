import type { Policy } from "@/types/policy";

/** 판매자 푸터 모달 문구. 지금은 가짜 문구이고, 실제 문구가 나오면 이 파일만 바꾼다. */
export const sellerPolicies = {
  terms: {
    title: "판매자 이용약관",
    sections: [
      {
        heading: "제1조 (목적)",
        body: "이 약관은 LIVE PICK STUDIO 에 입점한 판매자가 쇼핑몰·라이브·숏폼 서비스를 이용하는 조건과 절차를 정합니다.",
      },
      {
        heading: "제2조 (쇼핑몰 운영 권한)",
        body: "쇼핑몰마다 오너 1명과 직원 최대 4명이 함께 운영할 수 있습니다. 정산 계좌 변경, 세무 자료 열람, 직원 초대·권한 관리는 오너만 할 수 있습니다.",
      },
    ],
  },
  privacy: {
    title: "개인정보처리방침",
    sections: [
      {
        heading: "1. 판매자가 처리하는 고객 정보",
        body: "주문 처리에 필요한 이름, 연락처, 배송지만 볼 수 있으며, 주문 처리 목적 밖으로 쓰거나 내보낼 수 없습니다.",
      },
      {
        heading: "2. 보관과 파기",
        body: "배송 완료 후 법령이 정한 기간이 지나면 고객 정보는 자동으로 가려지고 파기됩니다.",
      },
    ],
  },
  partnership: {
    title: "입점 및 제휴 문의",
    sections: [
      {
        heading: "추가 쇼핑몰 입점",
        body: "새 쇼핑몰을 열려면 입점 신청서를 작성해 주세요. 한 판매자는 오너로 최대 3개 쇼핑몰을 운영할 수 있습니다.",
      },
      {
        heading: "제휴 문의",
        body: "마케팅·콘텐츠 제휴는 partner@livepick.example 로 보내 주세요.",
      },
    ],
  },
  support: {
    title: "파트너 지원센터",
    sections: [
      {
        heading: "파트너 전용 고객센터",
        body: "1588-0000 · 평일 09:00 ~ 18:00 (점심시간 12:00~13:00)",
      },
      {
        heading: "라이브 송출 장애",
        body: "방송 중 송출 장애는 라이브 방송 스튜디오의 장애 대응 안내를 먼저 확인해 주세요.",
      },
    ],
  },
} satisfies Record<string, Policy>;
