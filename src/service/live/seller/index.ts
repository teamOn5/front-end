import { apiMode } from "@/lib/apiMode";

import { sellerLiveApi } from "./sellerLiveApi";
import { mockChatEnabled, sellerLiveMock } from "./sellerLiveMock";
import type { SellerLivePort, SellerLiveRequest } from "./sellerLivePort";

/**
 * 완료된 API (LIVE-01·09·10·11·19·33) 는 API_MODE=api 면 진짜를 쓰고,
 * 아직 백엔드가 없는 기능(수정·취소·종료·채팅 설정·공지)은 true 로 바뀔 때까지 가짜를 쓴다.
 * 게이트웨이에 /api/v1/seller/lives/** 경로가 열려 있어야 점검·시작이 된다.
 */
const READY = {
  core: true,
  updateLive: false,
  cancelLive: false,
  terminateLive: false,
  chatSetting: false,
  notice: false,
};

export function sellerLiveService(): SellerLivePort {
  if (apiMode() !== "api") return sellerLiveMock;
  const pick = <K extends keyof SellerLivePort>(key: K, ready: boolean): SellerLivePort[K] =>
    ready ? sellerLiveApi[key] : sellerLiveMock[key];
  return {
    getLives: pick("getLives", READY.core),
    getStatusCounts: pick("getStatusCounts", READY.core),
    getLive: pick("getLive", READY.core),
    createLive: pick("createLive", READY.core),
    getPreflight: pick("getPreflight", READY.core),
    startLive: pick("startLive", READY.core),
    updateLive: pick("updateLive", READY.updateLive),
    cancelLive: pick("cancelLive", READY.cancelLive),
    terminateLive: pick("terminateLive", READY.terminateLive),
    updateChatSetting: pick("updateChatSetting", READY.chatSetting),
    updateNotice: pick("updateNotice", READY.notice),
    deleteNotice: pick("deleteNotice", READY.notice),
  };
}

/**
 * (임시) 수정 화면의 채팅 설정 값. LIVE-19 상세에 채팅 설정이 없어서
 * 가짜 모드는 가짜 저장소 값을, 진짜 모드는 켜짐(기본값)으로 본다.
 */
export async function sellerLiveChatEnabled(request: SellerLiveRequest, liveId: string) {
  return apiMode() === "api" && READY.chatSetting ? true : mockChatEnabled(request, liveId);
}
