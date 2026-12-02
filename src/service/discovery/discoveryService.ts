import { gatewayOrigin } from "@/config/apiuri";
import { createFetchClient, isSuccess } from "@/lib/fetchClients";
import { discoverHome } from "@/service/discovery/discoverContent";
import type { RemoteLiveItem } from "@/types/discovery";

const gateway = createFetchClient(gatewayOrigin());

type LiveListData = {
  page?: {
    content?: RemoteLiveItem[];
  };
};

export async function listLives(status: "LIVE" | "WAITING", keyword?: string) {
  const response = await gateway.get<LiveListData>("/api/v1/lives", {
    params: { status, keyword, size: 12 },
    timeout: 1500,
  });
  if (!isSuccess(response)) return [];
  return response.data?.page?.content ?? [];
}

export async function getDiscoverHome() {
  await listLives("LIVE");
  return discoverHome;
}

export function getCatalog() {
  return discoverHome;
}

export function findLive(id: string) {
  return discoverHome.lives.find((item) => item.id === id) ?? null;
}

export function findProduct(id: string) {
  return discoverHome.products.find((item) => item.id === id) ?? null;
}

export function findShort(id: string) {
  return discoverHome.shorts.find((item) => item.id === id) ?? null;
}

export function findUpcoming(id: string) {
  return discoverHome.upcoming.find((item) => item.id === id) ?? null;
}

export function searchCatalog(keyword: string) {
  const query = keyword.trim().toLowerCase();
  if (!query) return discoverHome;
  return {
    ...discoverHome,
    lives: discoverHome.lives.filter((item) =>
      `${item.title} ${item.brand} ${item.productName}`.toLowerCase().includes(query)
    ),
    products: discoverHome.products.filter((item) =>
      `${item.name} ${item.brand}`.toLowerCase().includes(query)
    ),
    shorts: discoverHome.shorts.filter((item) => item.title.toLowerCase().includes(query)),
    upcoming: discoverHome.upcoming.filter((item) =>
      `${item.title} ${item.meta}`.toLowerCase().includes(query)
    ),
  };
}
