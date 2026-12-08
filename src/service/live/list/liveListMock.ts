import { mockOk } from "@/service/mockOk";

import { mockLiveList, type MockLiveListItem } from "./liveListData";
import type { LiveListItem, LiveListPort } from "./liveListPort";

/** 가짜 알림 예약 (liveId → 예약 여부). 개발 서버가 켜져 있는 동안 남는다 */
const shared = globalThis as typeof globalThis & {
  __livepickLiveReservationStoreV1?: Map<string, boolean>;
};

function reservations() {
  shared.__livepickLiveReservationStoreV1 ??= new Map();
  return shared.__livepickLiveReservationStoreV1;
}

/** 예약하기·취소 뒤 가짜 목록에도 반영 */
export function setMockReservation(liveId: string, reserved: boolean) {
  reservations().set(liveId, reserved);
}

function strip(live: MockLiveListItem): LiveListItem {
  const item: Partial<MockLiveListItem> = { ...live };
  delete item.createdAt;
  delete item.recent;
  return item as LiveListItem;
}

export const liveListMock: LiveListPort = {
  async getLives(_viewer, { scope, status, category, keyword, sort, page, size }) {
    const store = reservations();
    const words = keyword.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const base = mockLiveList(Date.now())
      .map((live) => ({ ...live, reserved: store.get(live.liveId) ?? live.reserved }))
      .filter((live) => {
        if (scope === "RESERVED" && !live.reserved) return false;
        if (scope === "RECENT" && !live.recent) return false;
        if (category && live.category !== category) return false;
        if (words.length === 0) return true;
        const text = [live.title, live.shopName, ...live.hashtags].join(" ").toLowerCase();
        return words.some((word) => text.includes(word));
      });

    const statusCounts = {
      all: base.length,
      live: base.filter((live) => live.status === "LIVE").length,
      waiting: base.filter((live) => live.status === "WAITING").length,
      ended: base.filter((live) => live.status === "ENDED").length,
    };

    const filtered = status ? base.filter((live) => live.status === status) : base;
    filtered.sort((a, b) => {
      if (sort === "SCHEDULED") {
        const at = a.scheduledStartAt ?? "9999";
        const bt = b.scheduledStartAt ?? "9999";
        return at.localeCompare(bt);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / size));
    return mockOk({
      page: {
        content: filtered.slice(page * size, page * size + size).map(strip),
        page,
        size,
        totalElements: filtered.length,
        totalPages,
        hasNext: page + 1 < totalPages,
      },
      statusCounts,
    });
  },
};
