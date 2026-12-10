import { mockOk } from "@/service/mockOk";

import type { ShopSubscriber, ShopSubscriberPort } from "./shopSubscriberPort";

/** 가짜 구독자 (쇼핑몰마다 같은 목록) */
const mockSubscribers: ShopSubscriber[] = Array.from({ length: 37 }, (_, index) => ({
  subscriberUuid: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
  subscribedAt: new Date(Date.UTC(2026, 11, 9) - index * 86_400_000).toISOString(),
}));

export const shopSubscriberMock: ShopSubscriberPort = {
  async getSubscribers(_request, page, size) {
    const totalPages = Math.max(1, Math.ceil(mockSubscribers.length / size));
    return mockOk({
      content: mockSubscribers.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: mockSubscribers.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },
};
