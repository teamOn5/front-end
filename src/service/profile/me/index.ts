import { apiMode } from "@/lib/apiMode";

import { meProfileApi } from "./meProfileApi";
import { meProfileMock } from "./meProfileMock";
import type { MeProfilePort } from "./meProfilePort";

/**
 * 완료된 API(GET/PATCH /api/v1/profiles/me)는 API_MODE=api 면 진짜를 쓰고,
 * 백엔드가 아직 없는 기능은 true 로 바뀔 때까지 가짜를 쓴다.
 */
const READY = {
  profile: true,
  nickname: false,
  contact: false,
  email: false,
  password: false,
  withdraw: false,
  recentViews: false,
};

export function meProfileService(): MeProfilePort {
  if (apiMode() !== "api") return meProfileMock;
  const pick = <K extends keyof MeProfilePort>(key: K, ready: boolean): MeProfilePort[K] =>
    ready ? meProfileApi[key] : meProfileMock[key];
  return {
    getMe: pick("getMe", READY.profile),
    updateMe: pick("updateMe", READY.profile),
    checkNickname: pick("checkNickname", READY.nickname),
    requestContactCode: pick("requestContactCode", READY.contact),
    verifyContactCode: pick("verifyContactCode", READY.contact),
    requestEmailCode: pick("requestEmailCode", READY.email),
    verifyEmailCode: pick("verifyEmailCode", READY.email),
    changePassword: pick("changePassword", READY.password),
    withdraw: pick("withdraw", READY.withdraw),
    getRecentViews: pick("getRecentViews", READY.recentViews),
    clearRecentViews: pick("clearRecentViews", READY.recentViews),
  };
}
