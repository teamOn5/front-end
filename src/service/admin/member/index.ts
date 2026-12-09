import { adminMemberMock } from "./adminMemberMock";
import type { AdminMemberPort } from "./adminMemberPort";

/**
 * 관리자 회원 관리 API 는 아직 없다 (경로 미정).
 * API 가 정해지면 adminMemberApi.ts 를 만들고 apiMode() 로 고른다. 그 전까지는 API_MODE=api 여도 가짜 데이터.
 */
export function adminMemberService(): AdminMemberPort {
  return adminMemberMock;
}
