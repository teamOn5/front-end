import type { ProductListQuery, ProductListSort } from "@/service/product/list/productListPort";

/** 주소(?sort=&page=)에서 읽은 상품 목록 상태. page 는 0 부터 */
export type ProductListState = {
  sort: ProductListSort;
  page: number;
  category: string | null;
};

type Params = Record<string, string | string[] | undefined>;

/** 한 페이지 20개 (가로 4개 × 5줄. 2개 배열에서도 줄이 딱 맞는다) */
export const PRODUCT_LIST_PAGE_SIZE = 20;

export function parseProductListParams(params: Params): ProductListState {
  const sort = typeof params.sort === "string" ? params.sort : undefined;
  const page = Number.parseInt(typeof params.page === "string" ? params.page : "1", 10);
  const category = typeof params.category === "string" ? params.category : "";
  return {
    // UUID 모양이 아니면 버린다 (백엔드가 400 을 준다)
    category: /^[0-9a-f-]{36}$/i.test(category) ? category : null,
    sort: sort === "POPULAR" ? "POPULAR" : "LATEST",
    page: Number.isFinite(page) && page > 0 ? page - 1 : 0,
  };
}

/** 정렬이 바뀌면 1페이지로 */
export function productListHref(state: ProductListState, patch: Partial<ProductListState>) {
  const next = { ...state, ...patch, page: patch.sort ? 0 : (patch.page ?? state.page) };
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.sort !== "LATEST") params.set("sort", next.sort);
  if (next.page > 0) params.set("page", String(next.page + 1));
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export function toProductListQuery(state: ProductListState): ProductListQuery {
  return {
    sort: state.sort,
    page: state.page,
    size: PRODUCT_LIST_PAGE_SIZE,
    categoryUuid: state.category,
  };
}
