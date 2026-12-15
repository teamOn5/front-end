import { getPublicProducts, type PublicProduct } from "@/service/product/publicProducts";

/**
 * (임시) 비회원용 상품 상세. 게이트웨이가 상세(GET /api/v1/products/{uuid})는 막고 목록만 열어 줘서,
 * 공개 목록을 끝까지 읽어 두고 그 안에서 찾는다. 상세 설명(productDescription · detailContent)은 목록에 없다.
 * 게이트웨이가 상세를 열면 이 파일은 지운다.
 */
const PAGE_SIZE = 100;
/** 한 번에 같이 부르는 페이지 수 */
const PARALLEL = 8;
const KEEP_MS = 5 * 60_000;

type Index = { at: number; items: Promise<Map<string, PublicProduct>> };

const shared = globalThis as typeof globalThis & { __livepickGuestProducts?: Index };

async function readPage(page: number) {
  const response = await getPublicProducts({ page, size: PAGE_SIZE });
  if (!response.data) throw new Error("상품 목록을 읽지 못했어요.");
  return response.data;
}

async function readAll() {
  const first = await readPage(0);
  const items = [...first.content];
  for (let start = 1; start < first.totalPages; start += PARALLEL) {
    const count = Math.min(PARALLEL, first.totalPages - start);
    const pages = await Promise.all(Array.from({ length: count }, (_, i) => readPage(start + i)));
    items.push(...pages.flatMap((page) => page.content));
  }
  return new Map(items.map((item) => [item.productUuid, item]));
}

/** 못 찾거나 목록을 못 읽으면 null */
export async function findPublicProduct(productId: string) {
  let index = shared.__livepickGuestProducts;
  if (!index || Date.now() - index.at > KEEP_MS) {
    index = { at: Date.now(), items: readAll() };
    shared.__livepickGuestProducts = index;
  }
  try {
    return (await index.items).get(productId) ?? null;
  } catch {
    // 실패한 결과는 붙잡지 않는다
    if (shared.__livepickGuestProducts === index) delete shared.__livepickGuestProducts;
    return null;
  }
}
