import { MypageEmpty, MypagePagination } from "@/components/user/mypage/common/mypageUi";
import { MypageSortSelect } from "@/components/user/mypage/common/MypageSortSelect";
import { ProductResultCard } from "@/components/user/search/ProductResultCard";
import type { ProductListItem } from "@/service/product/list/productListPort";
import type { PageResult } from "@/types/response/pageResult";

import { productListHref, type ProductListState } from "./productListUrl";

const SORTS = [
  { value: "LATEST", label: "최신순" },
  { value: "POPULAR", label: "인기순" },
] as const;

/**
 * 상품 전체 목록 본문: 총 개수 · 정렬 + 카드 + 페이지
 * 카드는 검색 결과 상품 카드와 같다. 한 줄에 2개(모바일) → 3개(태블릿) → 4개(데스크톱)
 */
export function ProductListBrowser({
  state,
  result,
  errorMessage,
}: {
  state: ProductListState;
  result: PageResult<ProductListItem> | null;
  errorMessage: string | null;
}) {
  const href = (patch: Partial<ProductListState>) => productListHref(state, patch);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-700">
          총 <b className="font-semibold text-primary">{result?.totalElements ?? 0}</b>개의 상품
        </p>
        <MypageSortSelect
          label="정렬"
          value={state.sort}
          className="[&_select]:bg-white"
          options={SORTS.map((sort) => ({ ...sort, href: href({ sort: sort.value }) }))}
        />
      </div>

      {errorMessage && <p className="text-sm text-danger">{errorMessage}</p>}

      {result && result.content.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {result.content.map((product) => (
            <li key={product.productId} className="min-w-0">
              <ProductResultCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        !errorMessage && <MypageEmpty>아직 등록된 상품이 없어요.</MypageEmpty>
      )}

      {result && (
        <MypagePagination
          page={result.page}
          totalPages={result.totalPages}
          hrefFor={(page) => href({ page })}
        />
      )}
    </div>
  );
}
