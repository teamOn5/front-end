import type {
  MyNotification,
  MyNotificationSetting,
  NotificationChannels,
} from "./myNotificationPort";

type Seed = Omit<MyNotification, "notificationId" | "readAt" | "createdAt"> & {
  minutesAgo: number;
};

const SEEDS: Seed[] = [
  {
    notificationType: "LIVE_STARTED",
    category: "LIVE",
    title: "[아크네르 스튜디오] 25 S/S 컬렉션 라이브가 시작되었습니다!",
    content: "시청자 전용 15% 깜짝 타임쿠폰이 활성화되었습니다.",
    targetLink: "/lives/live-5001",
    payload: { highlight: "남은시간 14분" },
    isRead: false,
    minutesAgo: 1,
  },
  {
    notificationType: "ORDER_DELIVERED",
    category: "DELIVERY",
    title:
      "[모던어패럴] 고객님의 주문 상품(테일러드 오버핏 자켓)이 출고되어 CJ대한통운으로 전달되었습니다.",
    content: "운송장 번호: 648291038 | (배송지: 서울시 강남구 테헤란로 152 강남파이낸스센터 18층)",
    targetLink: "/mypage/orders",
    payload: { label: "배송 시작" },
    isRead: false,
    minutesAgo: 25,
  },
  {
    notificationType: "LIVE_STARTED",
    category: "LIVE",
    title: "구독 중인 [아크네르 스튜디오]의 실시간 라이브가 지금 시작되었습니다!",
    content:
      "방송 한정 특별 프로모션: 전 품목 즉시 적용 가능한 15% 라이브 전용 할인 쿠폰 지급 중. 실시간 Q&A 세션 진행 중입니다.",
    targetLink: "/lives/live-5001",
    payload: { highlight: "15% 라이브 전용 할인 쿠폰" },
    isRead: false,
    minutesAgo: 35,
  },
  {
    notificationType: "COUPON_EXPIRING",
    category: "BENEFIT_COUPON",
    title: "보유 중인 [주말 장바구니 10,000원 특별 할인] 쿠폰이 24시간 후 만료됩니다.",
    content: "최소 주문 금액 50,000원 이상 결제 시 적용 가능 (전 카테고리)",
    targetLink: "/mypage/coupons",
    payload: null,
    isRead: false,
    minutesAgo: 120,
  },
  {
    notificationType: "SHOP_SUBSCRIBED",
    category: "BENEFIT_COUPON",
    title: "회원님을 위한 5,000원 주말 깜짝 장바구니 할인 쿠폰이 발급되었습니다.",
    content: "30,000원 이상 결제 시 사용 가능 | 사용 유효기간: 발급일로부터 48시간 이내",
    targetLink: "/mypage/coupons",
    payload: { label: "쿠폰 지급" },
    isRead: true,
    minutesAgo: 60 * 22,
  },
  {
    notificationType: "INQUIRY_ANSWERED",
    category: "INQUIRY",
    title: "문의하신 “배송지 변경 요청의 건”에 대한 판매자 답변이 등록되었습니다.",
    content: "",
    targetLink: "/mypage/inquiries",
    payload: {
      quote:
        "안녕하세요 고객님, 요청하신 주소지(서울시 강남구 테헤란로)로 정상 변경되어 배송 처리 진행될 예정입니다. 감사합니다.",
    },
    isRead: true,
    minutesAgo: 60 * 24 * 2 + 30,
  },
  {
    notificationType: "PAYMENT_COMPLETED",
    category: "PAYMENT",
    title: "[V-Live 단독] 4K 스튜디오 뷰파인더 결제가 완료되었습니다.",
    content: "결제 금액 135,000원 | 신용카드 일시불",
    targetLink: "/mypage/orders",
    payload: null,
    isRead: true,
    minutesAgo: 60 * 24 * 2 + 200,
  },
  {
    notificationType: "LIVE_START_SCHEDULED",
    category: "LIVE",
    title: "예약하신 [노드 리빙랩] 겨울 패브릭 라이브가 30분 뒤 시작됩니다.",
    content: "라이브 시작 시 구독자 전용 쿠폰이 함께 지급됩니다.",
    targetLink: "/lives/live-5102",
    payload: null,
    isRead: true,
    minutesAgo: 60 * 24 * 3,
  },
  {
    notificationType: "ORDER_CANCELED",
    category: "ORDER",
    title: "[네오기어 테크몰] 주문 취소가 완료되었습니다.",
    content: "환불 예정 금액 89,000원 | 영업일 기준 3~5일 이내 환불됩니다.",
    targetLink: "/mypage/orders",
    payload: null,
    isRead: true,
    minutesAgo: 60 * 24 * 4,
  },
  {
    notificationType: "SHOP_SUBSCRIBED",
    category: "SHOP",
    title: "[LE MAÎTRE] 쇼핑몰 구독이 완료되었습니다.",
    content: "새 라이브와 신상품 소식을 가장 먼저 알려 드릴게요.",
    targetLink: "/mypage/subscriptions",
    payload: null,
    isRead: true,
    minutesAgo: 60 * 24 * 5,
  },
  {
    notificationType: "INQUIRY_UPDATED",
    category: "INQUIRY",
    title: "LIVE PICK 서비스 이용약관 개정 안내",
    content: "2025년 3월 1일부터 개정된 이용약관이 적용됩니다.",
    targetLink: null,
    payload: { label: "시스템 공지" },
    isRead: true,
    minutesAgo: 60 * 24 * 6,
  },
  {
    notificationType: "LIVE_CANCELED",
    category: "LIVE",
    title: "[오늘의 과수원] 딸기 수확 라이브가 일정 변경으로 취소되었습니다.",
    content: "새 방송 일정이 정해지면 다시 알려 드릴게요.",
    targetLink: null,
    payload: null,
    isRead: true,
    minutesAgo: 60 * 24 * 7,
  },
];

/** 알림 가짜 데이터 (디자인 예시). 페이지 확인용으로 24건을 만든다 */
export function mockMyNotifications(now: number): MyNotification[] {
  return Array.from({ length: 24 }, (_, index) => {
    const seed = SEEDS[index % SEEDS.length];
    const round = Math.floor(index / SEEDS.length);
    const { minutesAgo, ...rest } = seed;
    const createdAt = new Date(now - (minutesAgo + round * 60 * 24 * 8) * 60_000).toISOString();
    return {
      ...rest,
      notificationId: `noti-${String(index + 1).padStart(3, "0")}`,
      isRead: round > 0 ? true : seed.isRead,
      readAt: seed.isRead || round > 0 ? createdAt : null,
      createdAt,
    };
  });
}

export const MOCK_NOTIFICATION_SETTING: MyNotificationSetting = {
  allEnabled: true,
  benefitCouponEnabled: false,
  shopEnabled: true,
  liveEnabled: true,
  nightEnabled: false,
  marketingConsentedAt: null,
  nightConsentedAt: null,
  updatedAt: null,
};

export const MOCK_NOTIFICATION_CHANNELS: NotificationChannels = {
  pushDevices: [
    {
      deviceId: "device-1",
      deviceName: "iPhone 15 Pro",
      description: "iOS 17.4 • App v4.2",
      kind: "MOBILE",
      status: "ACTIVE",
    },
    {
      deviceId: "device-2",
      deviceName: "Chrome Mac OS",
      description: "macOS Sonoma • Web Push",
      kind: "DESKTOP",
      status: "ACTIVE",
    },
  ],
  email: {
    address: "wave_neon@kakao.com",
    description: "주요 주문 현황 및 보안 알림 수신 기본 계정",
    status: "ACTIVE",
  },
};
