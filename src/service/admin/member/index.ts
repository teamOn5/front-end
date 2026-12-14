import { API_FALLBACK } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { adminMemberMock } from "./adminMemberMock";
import type { AdminMemberPort } from "./adminMemberPort";

/** 관리자 회원 API 는 백엔드에 없다 */
const adminMemberApi: AdminMemberPort = {
  getMembers: async () => mockOk([]),
};

export function adminMemberService(): AdminMemberPort {
  return apiMode() === "api" && !API_FALLBACK ? adminMemberApi : adminMemberMock;
}
