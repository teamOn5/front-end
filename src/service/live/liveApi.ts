import { liveListApi } from "./list/liveListApi";
import { liveMock } from "./liveMock";
import type { LivePort, PopularLive } from "./livePort";

const POPULAR_SIZE = 4;

export const liveApi: LivePort = {
  /** GET /api/v1/lives?status=LIVE (로그인 없이 부를 수 있다) */
  async getPopularLives() {
    const response = await liveListApi.getLives(null, {
      scope: "ALL",
      status: "LIVE",
      category: null,
      keyword: "",
      sort: "POPULAR",
      page: 0,
      size: 20,
    });
    if (!response.data) return { ...response, data: null };
    const data: PopularLive[] = response.data.page.content
      .slice(0, POPULAR_SIZE)
      .map((live, index) => ({
        liveId: live.liveId,
        shopName: live.shopName,
        title: live.title,
        description: "",
        thumbnailUrl: live.thumbnailUrl,
        viewerCount: live.viewerCount ?? 0,
        productCount: live.productCount,
        rank: index + 1,
        tag: "",
        benefit: live.maxCouponDiscount
          ? `최대 ${live.maxCouponDiscount.toLocaleString("ko-KR")}원 쿠폰`
          : "",
      }));
    return { ...response, data };
  },
  /** 백엔드에 없는 화면 장식 값이라 고정 값을 그대로 쓴다 */
  getBroadcastHubStatus: liveMock.getBroadcastHubStatus,
};
