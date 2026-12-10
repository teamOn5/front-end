import { apiMode } from "@/lib/apiMode";
import { unsupported } from "@/service/unsupported";

import { adminMemberMock } from "./adminMemberMock";
import type { AdminMemberPort } from "./adminMemberPort";

/** 관리자 회원 API 는 백엔드에 없다 */
const adminMemberApi: AdminMemberPort = {
  getMembers: async () => unsupported("회원 목록·정지 관리는 아직 지원하지 않아요."),
};

export function adminMemberService(): AdminMemberPort {
  return apiMode() === "api" ? adminMemberApi : adminMemberMock;
}
