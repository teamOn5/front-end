import { unsplash } from "@/service/search/searchMockUtils";

import type { InquiryOrderOption, InquiryShopOption, MyInquiry } from "./myInquiryPort";

function at(now: number, daysAgo: number, hour: number, minute = 0) {
  const date = new Date(now - daysAgo * 86_400_000);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const MOCK_INQUIRY_DESK_STATS = { averageWaitHours: 1.8, sameDayResolvedRate: 98.4 };

export const MOCK_INQUIRY_SHOPS: InquiryShopOption[] = [
  { shopUuid: "mono-archive", shopName: "모노 아카이브" },
  { shopUuid: "shop-2001", shopName: "아크네르 테크놀로지 스튜디오" },
  { shopUuid: "shop-2003", shopName: "네오기어 테크몰" },
  { shopUuid: "shop-2004", shopName: "노드 리빙랩" },
];

export function mockInquiryOrders(now: number): InquiryOrderOption[] {
  return [
    {
      shopUuid: "shop-2001",
      orderNumber: "ORD-8492048",
      productName: "[V-Live 단독] 4K 스튜디오 뷰파인더 Pro 에디션 + 모니터 암 패키지",
      extraCount: 1,
      thumbnailUrl: unsplash("1603400521630-9f2de124b33b", 200),
      orderedAt: at(now, 2, 19, 12),
      deliveryStatusLabel: "배송준비중",
      quantity: 1,
      price: 135000,
      sellerName: "아크네르 테크놀로지 스튜디오",
      fromLive: true,
    },
    {
      shopUuid: "shop-2003",
      orderNumber: "ORD-7719203",
      productName: "울트라 슬림 LED 조명 키트",
      extraCount: 0,
      thumbnailUrl: unsplash("1546213290-e1b492ab3eee", 200),
      orderedAt: at(now, 5, 17, 2),
      deliveryStatusLabel: "배송준비중",
      quantity: 1,
      price: 89000,
      sellerName: "네오기어 테크몰",
      fromLive: false,
    },
    {
      shopUuid: "shop-2004",
      orderNumber: "ORD-6629011",
      productName: "무선 핀마이크 송수신기 듀얼셋",
      extraCount: 0,
      thumbnailUrl: unsplash("1592343516109-362f7bd871aa", 200),
      orderedAt: at(now, 16, 9, 40),
      deliveryStatusLabel: "배송완료",
      quantity: 1,
      price: 64000,
      sellerName: "노드 리빙랩",
      fromLive: false,
    },
  ];
}

/** 문의 내역 가짜 데이터 (디자인 예시) */
export function mockMyInquiries(now: number): MyInquiry[] {
  const orders = mockInquiryOrders(now);
  return [
    {
      inquiryId: "inq-3044",
      inquiryNumber: "INQ-20250228-044",
      type: "DELIVERY",
      status: "ANSWERED",
      title: "라이브 방송 한정 특가 패키지 택배 배송 송장 번호 조회 및 도착 예정일 확인 요청",
      content:
        "어제 19시 V-Studio 라이브 커머스 방송 중 주문한 [4K 스튜디오 뷰파인더 Pro + 포터블 삼각대 세트] 관련 문의드립니다.\n주문 상세 내역에서 현재 '배송 준비중'으로 표시되어 있는데, 금주 주말 스튜디오 현장 촬영이 예정되어 있어 반드시 목요일까지는 수령이 필요합니다. 물류센터 출고 예정 시간과 실시간 택배 송장 번호가 언제 생성되는지 확인 부탁드립니다.",
      recipient: "SHOP",
      shopUuid: "shop-2001",
      shopName: "아크네르 테크놀로지 스튜디오",
      order: orders[0],
      attachments: [
        {
          mediaId: "m-1",
          fileName: "order_screenshot_01.png",
          contentType: "image/png",
          fileSize: 1_258_291,
          fileUrl: null,
        },
        {
          mediaId: "m-2",
          fileName: "shoot_schedule_feb28.pdf",
          contentType: "application/pdf",
          fileSize: 491_520,
          fileUrl: null,
        },
      ],
      notifyChannelLabel: null,
      createdAt: at(now, 1, 14, 20),
      answer: {
        responderName: "CS 품질관리 1팀 박서연 책임매니저",
        answeredAt: at(now, 1, 16, 5),
        content:
          "안녕하세요, V-COMMERCE VIP 고객센터 박서연 매니저입니다. 방송 중 저희 프로페셔널 스튜디오 패키지를 믿고 주문해주셔서 진심으로 감사드립니다.\n\n고객님께서 문의해주신 주문건 #ORD-8492048의 경우, 라이브 방송 익일 특급 출고 라인으로 배정되어 금일 15:30부로 CJ대한통운 메가허브 물류센터에서 집하 완료되었습니다.\n\n주말 촬영 일정에 지장이 없도록 전담 배송 기사님께 현장 우선배송 요청 메모를 등록해 드렸습니다. 추가 궁금하신 점이나 긴급 상황 발생 시 언제든 재문의 주시면 신속하게 지원하겠습니다. 감사합니다.",
        ticketStatusLabel: "해결 완료",
        shipping: {
          carrier: "CJ대한통운 (특급익일택배)",
          trackingNumber: "6892-4910-8273",
          expectedArrival: at(now, -1, 16),
        },
      },
    },
    {
      inquiryId: "inq-3043",
      inquiryNumber: "INQ-20250228-043",
      type: "ORDER",
      status: "WAITING",
      title: "배송지 변경 요청의 건 (상세 동/호수 기재 누락 정정)",
      content:
        "방금 주문 완료했는데, 자동완성 주소로 들어가면서 아파트 동/호수가 빠진 채 '102동'까지만 입력되었습니다. 정확한 주소는 '102동 1404호'입니다.\n출고 전 배송지 주소 변경 부탁드립니다!",
      recipient: "SHOP",
      shopUuid: "shop-2003",
      shopName: "네오기어 테크몰",
      order: orders[1],
      attachments: [],
      notifyChannelLabel: "앱 푸시 알림",
      createdAt: at(now, 1, 17, 10),
      answer: null,
    },
    {
      inquiryId: "inq-3012",
      inquiryNumber: "INQ-20250218-012",
      type: "CANCEL",
      status: "ANSWERED",
      title: "단순 변심 반품 절차 및 무료 회수 택배 기사님 방문 일정 문의",
      content: "단순 변심으로 반품하고 싶은데 회수 기사님 방문 일정을 알 수 있을까요?",
      recipient: "SHOP",
      shopUuid: "shop-2004",
      shopName: "노드 리빙랩",
      order: orders[2],
      attachments: [],
      notifyChannelLabel: null,
      createdAt: at(now, 11, 10, 15),
      answer: {
        responderName: "노드 리빙랩 고객지원",
        answeredAt: at(now, 11, 11, 30),
        content:
          "반품 접수 완료되었습니다. 회수 기사님이 영업일 기준 2~3일 안에 방문할 예정입니다.",
        ticketStatusLabel: "해결 완료",
        shipping: null,
      },
    },
    {
      inquiryId: "inq-3088",
      inquiryNumber: "INQ-20250205-088",
      type: "LIVE",
      status: "ANSWERED",
      title: "쇼퍼블 숏폼 시청 리워드 포인트 및 럭키드로우 쿠폰 적립 내역 불일치 확인",
      content: "숏폼 시청 리워드 포인트가 적립되지 않았습니다. 캡처 첨부합니다.",
      recipient: "PLATFORM",
      shopUuid: null,
      shopName: null,
      order: null,
      attachments: [
        {
          mediaId: "m-3",
          fileName: "reward_history.png",
          contentType: "image/png",
          fileSize: 860_000,
          fileUrl: null,
        },
      ],
      notifyChannelLabel: null,
      createdAt: at(now, 24, 19, 40),
      answer: {
        responderName: "LIVE PICK 고객센터",
        answeredAt: at(now, 23, 9, 40),
        content:
          "확인 결과 누락된 포인트 1,200P 를 적립해 드렸습니다. 이용에 불편을 드려 죄송합니다.",
        ticketStatusLabel: "해결 완료",
        shipping: null,
      },
    },
  ];
}
