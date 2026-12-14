import type { DeliveryAddress } from "./addressPort";

/** 배송 요청사항 선택지 (디자인 예시) */
export const DELIVERY_MEMO_OPTIONS = [
  "문 앞 부재 시 경비실 위탁",
  "문 앞에 놓아 주세요",
  "배송 전 연락 부탁드립니다",
  "도착 전 전화 필수 (평일 주간만 수령 가능)",
  "공동현관 비밀번호 *ㅇㅇㅇ",
] as const;

/** 배송지 가짜 데이터 (디자인 예시 그대로) */
export function mockAddresses(): DeliveryAddress[] {
  return [
    {
      addressId: "address-1",
      label: "우리집",
      kind: "HOME",
      recipientName: "김서연",
      phone: "010-8832-7210",
      zipCode: "04123",
      address1: "서울특별시 마포구 백범로 31길 21",
      address2: "서울창업허브 본관 803호",
      deliveryMemo: "문 앞 부재 시 경비실 위탁",
      isDefault: true,
      updatedAt: "2025-02-10T14:22:00+09:00",
    },
    {
      addressId: "address-2",
      label: "회사 (스튜디오)",
      kind: "OFFICE",
      recipientName: "김서연 (제작팀)",
      phone: "010-8832-7210",
      zipCode: "06134",
      address1: "서울특별시 강남구 테헤란로 152",
      address2: "강남파이낸스센터 14층 미디어랩 스튜디오 데스크",
      deliveryMemo: "도착 전 전화 필수 (평일 주간만 수령 가능)",
      isDefault: false,
      updatedAt: "2025-01-28T09:15:00+09:00",
    },
  ];
}
