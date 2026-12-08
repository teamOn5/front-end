import { mockOk } from "@/service/mockOk";
import type { ApiResponse } from "@/types/response/apiResponse";

import { mockLiveDetail, mockUpcomingLives } from "./liveDetailData";
import type { LiveDetail, LiveDetailPort } from "./liveDetailPort";

function notFound(): ApiResponse<LiveDetail> {
  return {
    status: 404,
    code: "LIVE4040",
    message: "라이브를 찾을 수 없습니다.",
    data: null,
    errors: null,
  };
}

export const liveDetailMock: LiveDetailPort = {
  async getDetail(_viewer, liveId) {
    const detail = mockLiveDetail(liveId, Date.now());
    return detail ? mockOk(detail) : notFound();
  },
  async getUpcoming(_viewer, size) {
    return mockOk(mockUpcomingLives(Date.now()).slice(0, size));
  },
};
