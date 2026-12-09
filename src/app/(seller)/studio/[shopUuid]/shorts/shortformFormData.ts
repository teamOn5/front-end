import type { ShortformProductChoice } from "@/components/seller/shorts/SellerShortformFields";
import { sellerLiveService } from "@/service/live/seller";
import type { SellerLiveRequest } from "@/service/live/seller/sellerLivePort";
import { productManageService } from "@/service/product/manage";
import { shortformViewerService } from "@/service/shortform/viewer";

/** 숏폼 등록·수정 화면 공통: 카테고리((임시) 가짜) · 내 쇼핑몰 상품 */
export async function loadShortformFormData(request: SellerLiveRequest) {
  const [categories, products] = await Promise.all([
    shortformViewerService().getCategories(),
    productManageService().getProducts(request, {
      category: "ALL",
      keyword: "",
      page: 0,
      size: 100,
    }),
  ]);
  const choices: ShortformProductChoice[] = (products.data?.content ?? [])
    .filter((item) => item.saleStatus !== "HIDDEN")
    .map((item) => ({
      productId: item.productId,
      productName: item.productName,
      options: item.options
        .filter((option) => option.enabled)
        .map((option) => ({
          productOptionId: option.optionId,
          name: [option.color, option.size].filter(Boolean).join(" / ") || "기본",
        })),
    }));
  return { categories: categories.data ?? [], choices };
}

/** 라이브 추출: 끝난 라이브 (최근 순) */
export async function loadEndedLives(request: SellerLiveRequest) {
  const response = await sellerLiveService().getLives(request, {
    status: ["TERMINATED"],
    category: null,
    keyword: "",
    sort: "LATEST",
    page: 0,
    size: 50,
  });
  return (response.data?.content ?? []).map((item) => ({
    liveId: item.liveId,
    title: item.title,
    endedAt: item.endedAt,
    startedAt: item.startedAt,
  }));
}

export type EndedLive = Awaited<ReturnType<typeof loadEndedLives>>[number];
