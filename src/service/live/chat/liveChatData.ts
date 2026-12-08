import type { LiveChatMessage } from "./liveChatPort";

/** 가짜 채팅 첫 화면 (디자인 예시 대화) */
export function seedChatMessages(liveId: string, now: number): LiveChatMessage[] {
  const at = (minutesAgo: number) => new Date(now - minutesAgo * 60_000).toISOString();
  const message = (
    id: string,
    nickname: string,
    role: LiveChatMessage["sender"]["role"],
    content: string,
    minutesAgo: number
  ): LiveChatMessage => ({
    messageUuid: `${liveId}-${id}`,
    clientMessageId: null,
    liveUuid: liveId,
    type: "TEXT",
    sender: { userUuid: null, nickname, profileImageUrl: null, role },
    content,
    createdAt: at(minutesAgo),
  });
  return [
    message(
      "m1",
      "김민서",
      "VIEWER",
      "모델분 착용하신 베이지 실크 셔츠 55 사이즈 여유핏인가요? 소매 기장도 궁금해요.",
      6
    ),
    message(
      "m2",
      "studio_yoo",
      "VIEWER",
      "셋업 팬츠 핀턱 라인이 진짜 예술이네요. 주름 잘 안 가는 소재인가요?",
      5
    ),
    message(
      "m3",
      "jihyun_atelier",
      "VIEWER",
      "색감 화면이랑 실제랑 거의 동일한가요? 단추 마감 자개인지도 봐주세요!",
      4
    ),
    message(
      "m4",
      "홍길동",
      "HOST",
      "@jihyun_atelier 님! 천연 천연 백자개 단추 100% 가공으로 은은한 빛 반사가 특징입니다. 지금 바로 카메라 클로즈업 들어갈게요!",
      3
    ),
    message(
      "m5",
      "르블랑 공식",
      "SELLER",
      "📢 방송 중 구매 고객 전원 실크 트윌리 스카프 증정! 쿠폰 탭에서 15% 쿠폰 먼저 받아 주세요.",
      2.5
    ),
    message("m6", "에스더", "VIEWER", "방금 입장했습니다. 톤온톤 무드 너무 차분하고 좋네요 🤍", 2),
  ];
}
