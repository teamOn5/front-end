import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";

import { sellerLiveApi } from "./sellerLiveApi";
import { mockChatEnabled, sellerLiveMock } from "./sellerLiveMock";
import type { SellerLivePort, SellerLiveRequest } from "./sellerLivePort";

/**
 * API_MODE=api 면 진짜 live-service, 아니면 가짜 데이터 (섞지 않는다).
 * 백엔드에 없는 기능(채팅 설정·공지)은 진짜 모드에서 "지원하지 않음"으로 실패한다.
 */
export function sellerLiveService(): SellerLivePort {
  return apiMode() === "api" ? readsFallback(sellerLiveApi, sellerLiveMock) : sellerLiveMock;
}

/**
 * 수정 화면의 채팅 설정 값. 판매자 상세에 채팅 설정이 없어서
 * 가짜 모드는 가짜 저장소 값을, 진짜 모드는 켜짐(기본값)으로 본다.
 */
export async function sellerLiveChatEnabled(request: SellerLiveRequest, liveId: string) {
  return apiMode() === "api" ? true : mockChatEnabled(request, liveId);
}
