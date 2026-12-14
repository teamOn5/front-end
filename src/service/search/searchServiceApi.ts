import { searchServiceUrl } from "@/config/apiuri";
import { createFetchClient, isSuccess } from "@/lib/fetchClients";
import type { PageResult } from "@/types/response/pageResult";

/**
 * search-service 통합 검색: GET /api/v1/search?keyword=&type=&page=&size=
 * - keyword 는 1~20자
 * - 연관 검색어와 띄어쓰기 차이를 서버가 알아서 찾아 준다
 * - 정렬은 최신순만 있다 (라이브 createdAt, 쇼핑몰 updatedAt). (임시) 인기순도 같은 순서다.
 */
const searchClient = createFetchClient(searchServiceUrl());

export type SearchLiveSummary = {
  liveId: string;
  title: string;
  description: string | null;
  status: "CREATED" | "READY" | "RUNNING" | "PAUSED" | "TERMINATED" | "CANCELED";
  category: string | null;
  hashtags: string[];
  thumbnailUrl: string | null;
  shopUuid: string | null;
  shopName: string | null;
  scheduledStartAt: string | null;
  startedAt: string | null;
};

export type SearchShopSummary = {
  shopUuid: string;
  shopName: string;
  shopDescription: string | null;
  shopStatus: string;
  subscriberCount: number;
};

type SearchServiceResult = {
  lives: PageResult<SearchLiveSummary> | null;
  shops: PageResult<SearchShopSummary> | null;
};

type SearchQuery = { keyword: string; page: number; size: number };

async function search(type: "LIVE" | "SHOP", query: SearchQuery, accessToken?: string | null) {
  const response = await searchClient.get<SearchServiceResult>("/api/v1/search", {
    params: { ...query, type },
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    timeout: 5000,
  });
  return isSuccess(response) ? response.data : null;
}

/** 실패하면 null → 부르는 쪽이 각 서비스의 검색으로 대신한다 */
export async function searchLives(query: SearchQuery) {
  return (await search("LIVE", query))?.lives ?? null;
}

export async function searchShops(query: SearchQuery, accessToken: string | null) {
  return (await search("SHOP", query, accessToken))?.shops ?? null;
}
