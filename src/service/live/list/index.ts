import { readsFallback } from "@/lib/apiFallback";
import { apiMode } from "@/lib/apiMode";
import { mockOk } from "@/service/mockOk";

import { liveListApi } from "./liveListApi";
import { liveListMock } from "./liveListMock";
import type { LiveListPort } from "./liveListPort";

/** "최근 시청한 채널"(RECENT)은 백엔드에 없어서 진짜 모드에서는 빈 목록을 보여 준다 */
export function liveListService(): LiveListPort {
  if (apiMode() !== "api") return liveListMock;
  return {
    async getLives(viewer, query) {
      if (query.scope !== "RECENT") {
        return readsFallback(liveListApi, liveListMock).getLives(viewer, query);
      }
      return mockOk({
        page: {
          content: [],
          page: 0,
          size: query.size,
          totalElements: 0,
          totalPages: 0,
          hasNext: false,
        },
        statusCounts: { all: 0, live: 0, waiting: 0, ended: 0 },
      });
    },
  };
}
