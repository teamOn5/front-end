import { findSellerMockLive } from "@/service/live/seller/sellerLiveMock";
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
    // 판매자 화면(가짜)에서 만든 라이브도 열 수 있게
    const detail = mockLiveDetail(liveId, Date.now()) ?? (await findSellerMockLive(liveId));
    return detail ? mockOk(detail) : notFound();
  },
  async getUpcoming(_viewer, size) {
    return mockOk(mockUpcomingLives(Date.now()).slice(0, size));
  },
};
