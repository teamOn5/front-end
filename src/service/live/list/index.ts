import { apiMode } from "@/lib/apiMode";

import { liveListApi } from "./liveListApi";
import { liveListMock } from "./liveListMock";
import type { LiveListPort } from "./liveListPort";

/** 목록은 진짜 API 가 있다. "최근 시청한 채널"(RECENT)은 백엔드에 없어서 가짜를 쓴다 */
const READY = { lives: true, recent: false };

export function liveListService(): LiveListPort {
  const api = apiMode() === "api";
  return {
    getLives(viewer, query) {
      const ready = query.scope === "RECENT" ? READY.recent : READY.lives;
      return (api && ready ? liveListApi : liveListMock).getLives(viewer, query);
    },
  };
}
