import { liveProducts } from "@/service/live/seller/sellerLiveMock";
import { mockOk } from "@/service/mockOk";
import { productManageMock } from "@/service/product/manage/productManageMock";
import type { ApiResponse } from "@/types/response/apiResponse";

import {
  mockShortformCategories,
  mockShortformComments,
  mockShortforms,
  type MockShortform,
} from "./shortformViewerData";
import type {
  ShortformDetail,
  ShortformListQuery,
  ShortformSummary,
  ShortformViewerPort,
} from "./shortformViewerPort";

const COMMENT_PAGE_SIZE = 10;

function notFound<T>(): ApiResponse<T> {
  return {
    status: 404,
    code: "SHORTFORM4040",
    message: "숏폼을 찾을 수 없어요.",
    data: null,
    errors: null,
  };
}

/** 카테고리·정렬을 적용한 순서 */
function ordered(category: string | null, sort: ShortformListQuery["sort"]) {
  const list = category
    ? mockShortforms.filter((short) => short.categoryPath.includes(category))
    : [...mockShortforms];
  return sort === "VIEWS"
    ? list.sort((a, b) => b.viewCount - a.viewCount)
    : list.sort((a, b) => a.publishedOrder - b.publishedOrder);
}

function toSummary(short: MockShortform): ShortformSummary {
  return {
    shortformId: short.shortformId,
    title: short.title,
    shopName: short.shopName,
    thumbnailUrl: short.thumbnailUrl,
    durationSeconds: short.durationSeconds,
    viewCount: short.viewCount,
  };
}

function toDetail(short: MockShortform): ShortformDetail {
  return {
    ...toSummary(short),
    description: short.description,
    hashtags: [...short.hashtags],
    shop: { ...short.shop },
    videoUrl: short.videoUrl,
    likeCount: short.likeCount,
    commentCount: short.commentCount,
    productCount: short.productCount,
    liked: short.liked,
  };
}

function offset(cursor: string | null) {
  const value = Number.parseInt(cursor ?? "0", 10);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/**
 * (임시) 숏폼 가짜 구현. 화면 확인용이라 저장하는 기능은 없다.
 * 피드는 목록 끝에 닿으면 처음부터 다시 이어 붙여 무한 스크롤을 확인할 수 있게 한다.
 */
export const shortformViewerMock: ShortformViewerPort = {
  async getCategories() {
    return mockOk(structuredClone(mockShortformCategories));
  },

  async getList({ category, sort, cursor, size }) {
    const list = ordered(category, sort);
    const start = offset(cursor);
    const items = list.slice(start, start + size).map(toSummary);
    const next = start + size;
    return mockOk({ items, nextCursor: next < list.length ? String(next) : null });
  },

  async getDetail(_viewer, shortformId) {
    const short = mockShortforms.find((item) => item.shortformId === shortformId);
    return short ? mockOk(toDetail(short)) : notFound();
  },

  async getFeed(_viewer, { category, sort, cursor, size }) {
    const list = ordered(category, sort);
    if (list.length === 0) return mockOk({ items: [], nextCursor: null });
    const start = offset(cursor);
    const items = Array.from({ length: size }, (_, index) =>
      toDetail(list[(start + index) % list.length])
    );
    return mockOk({ items, nextCursor: String(start + size) });
  },

  async getProducts(shortformId) {
    const index = mockShortforms.findIndex((item) => item.shortformId === shortformId);
    if (index < 0) return mockOk([]);
    // 라이브 가짜 데이터처럼 그 쇼핑몰의 가짜 상품을 연결한다 → 상품 상세(/products/{id})로 이어진다
    const response = await productManageMock.getProducts(
      { shopUuid: mockShortforms[index].shop.shopUuid ?? "", accessToken: null },
      { category: "ALL", keyword: "", page: 0, size: 100 }
    );
    const products = (response.data?.content ?? []).filter((item) => item.saleStatus !== "HIDDEN");
    if (products.length === 0) return mockOk([]);
    const count = Math.min(mockShortforms[index].productCount, products.length);
    const picked = Array.from(
      { length: count },
      (_, at) => products[(index * 3 + at) % products.length]
    );
    const refs = picked.flatMap((product) =>
      product.options
        .filter((option) => option.enabled)
        .map((option) => ({ productId: product.productId, productOptionId: option.optionId }))
    );
    return mockOk(liveProducts(refs, picked));
  },

  async getComments(viewer, shortformId, cursor) {
    const short = mockShortforms.find((item) => item.shortformId === shortformId);
    if (!short) return mockOk({ items: [], nextCursor: null });
    const all = mockShortformComments(short, viewer !== null, Date.now());
    const start = offset(cursor);
    const next = start + COMMENT_PAGE_SIZE;
    return mockOk({
      items: all.slice(start, next),
      nextCursor: next < all.length ? String(next) : null,
    });
  },
};

/** 피드가 이 숏폼 다음부터 이어지도록 시작 위치를 찾는다 (없으면 처음부터) */
export function mockFeedCursorAfter(
  shortformId: string,
  category: string | null,
  sort: ShortformListQuery["sort"]
) {
  const index = ordered(category, sort).findIndex((item) => item.shortformId === shortformId);
  return String(index + 1);
}
