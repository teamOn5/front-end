import type { NoticeCategory, ShopNotice } from "./shopNoticePort";

type Seed = [
  title: string,
  category: NoticeCategory,
  daysAgo: number,
  views: number,
  visible: boolean,
  pinned: boolean,
];

const BODY = `안녕하세요, LIVE PICK 스튜디오 운영팀입니다.

현재 시즌 프로모션 진행으로 인한 주문량 급증과 더불어 협력 택배사의 정기 시스템 인프라 정밀 점검이 진행되고 있습니다.

■ 영향 기간: 점검 공지일로부터 3일
■ 주요 안내:
- 일반 출고 마감 시각이 기존 16:00에서 14:00로 단축 운영됩니다.`;

/** 디자인 순서 (최신 → 예전). 노출 중 3건 + 예약 1건 + 종료 10건 = 14건 */
const SEEDS: Seed[] = [
  ["[필독] 시즌 물량 증가에 따른 출고 지연 안내", "DELIVERY", 1, 4210, true, true],
  ["스페셜 라이브 팝업 방송 및 구매인증 이벤트 안내", "EVENT", 5, 1980, true, false],
  ["겨울 아우터 2차 리오더 입고 안내", "PRODUCT", 8, 1325, true, false],
  ["[완료] 결제 모듈 및 라이브 채팅 서버 정기 점검", "SYSTEM", 14, 890, false, false],
  ["연말 택배 휴무 일정 안내", "DELIVERY", 18, 2044, false, false],
  ["가을 시즌 오프 최대 40% 할인 종료 안내", "EVENT", 24, 3120, false, false],
  ["니트 컬렉션 재입고 완료 안내", "PRODUCT", 30, 1540, false, false],
  ["고객센터 운영 시간 변경 안내", "GENERAL", 37, 760, false, false],
  ["추석 연휴 배송 및 고객센터 휴무 안내", "DELIVERY", 45, 2988, false, false],
  ["라이브 방송 알림 신청 이벤트 당첨자 발표", "EVENT", 52, 1211, false, false],
  ["교환·반품 접수 방법 변경 안내", "GENERAL", 60, 944, false, false],
  ["앱 결제 오류 임시 점검 완료", "SYSTEM", 68, 503, false, false],
  ["스토어 오픈 기념 감사 쿠폰 지급 안내", "EVENT", 75, 3870, false, false],
];

function at(base: number, days: number, hour = 10) {
  const date = new Date(base - days * 86_400_000);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

/** 쇼핑몰 하나의 가짜 공지 14건 (요청 시각 기준으로 날짜를 만든다) */
export function seedShopNotices(now: number): ShopNotice[] {
  const list: ShopNotice[] = SEEDS.map(
    ([title, category, daysAgo, views, visible, pinned], index) => ({
      noticeUuid: `notice-${String(index + 1).padStart(3, "0")}`,
      noticeTitle: title,
      noticeContent: BODY,
      isPinned: pinned,
      publishedAt: at(now, daysAgo),
      createdAt: at(now, daysAgo),
      updatedAt: at(now, daysAgo),
      noticeCategory: category,
      isVisible: visible,
      scheduledAt: null,
      viewCount: views,
      bannerMediaId: null,
      bannerUrl: null,
    })
  );
  // 예약 게시 1건 (5일 뒤 오전 10시)
  const scheduledAt = at(now, -5);
  list.splice(3, 0, {
    noticeUuid: "notice-014",
    noticeTitle: "아틀리에 레더 오브제 2차 리오더 프리오더 일정 공지",
    noticeContent: BODY,
    isPinned: false,
    publishedAt: null,
    createdAt: at(now, 0, 9),
    updatedAt: at(now, 0, 9),
    noticeCategory: "PRODUCT",
    isVisible: true,
    scheduledAt,
    viewCount: 0,
    bannerMediaId: null,
    bannerUrl: null,
  });
  return list;
}
