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
/** 일부 페이지를 못 읽은 목록은 짧게만 쓰고 다시 읽는다 */
const KEEP_PARTIAL_MS = 15_000;
/** 다 읽은 목록에 없는 상품은 이 시간이 지났을 때만 새로 읽어 본다 (방금 등록된 상품) */
const RECHECK_MS = 30_000;

type Catalog = { items: Map<string, PublicProduct>; complete: boolean };
type Index = { at: number; catalog: Promise<Catalog> };

const shared = globalThis as typeof globalThis & { __livepickGuestProducts?: Index };

/** 한 페이지. 실패하면 한 번 더 부르고, 그래도 안 되면 null */
async function readPage(page: number) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await getPublicProducts({ page, size: PAGE_SIZE });
    if (response.data) return response.data;
  }
  return null;
}

/** 첫 페이지를 못 읽으면 던진다. 나머지 페이지는 못 읽어도 읽은 만큼 쓴다 */
async function readAll(): Promise<Catalog> {
  const first = await readPage(0);
  if (!first) throw new Error("상품 목록을 읽지 못했어요.");
  const items = [...first.content];
  let complete = true;
  for (let start = 1; start < first.totalPages; start += PARALLEL) {
    const count = Math.min(PARALLEL, first.totalPages - start);
    const pages = await Promise.all(Array.from({ length: count }, (_, i) => readPage(start + i)));
    for (const page of pages) {
      if (page) items.push(...page.content);
      else complete = false;
    }
  }
  return { items: new Map(items.map((item) => [item.productUuid, item])), complete };
}

function freshIndex() {
  const index: Index = { at: Date.now(), catalog: readAll() };
  shared.__livepickGuestProducts = index;
  return index;
}

async function lookup(index: Index, productId: string) {
  try {
    const catalog = await index.catalog;
    return { product: catalog.items.get(productId) ?? null, complete: catalog.complete };
  } catch {
    // 실패한 결과는 붙잡지 않는다
    if (shared.__livepickGuestProducts === index) delete shared.__livepickGuestProducts;
    return { product: null, complete: false };
  }
}

/**
 * 공개 목록에서 상품을 찾는다.
 * - found: 찾음 · missing: 목록을 다 읽었는데 없음 · failed: 목록을 (다) 못 읽어서 모름
 */
export async function findPublicProduct(
  productId: string
): Promise<
  { state: "found"; product: PublicProduct } | { state: "missing" | "failed"; product: null }
> {
  let index = shared.__livepickGuestProducts;
  const stale = (current: Index) => Date.now() - current.at > KEEP_MS;
  if (!index || stale(index)) index = freshIndex();

  let result = await lookup(index, productId);
  // 오래된 목록에 없거나 일부만 읽힌 목록이면 새로 한 번 더 읽는다 (그 사이 등록된 상품 · 실패한 페이지)
  if (!result.product && Date.now() - index.at > (result.complete ? RECHECK_MS : KEEP_PARTIAL_MS)) {
    const current = shared.__livepickGuestProducts;
    index = current && current !== index && !stale(current) ? current : freshIndex();
    result = await lookup(index, productId);
  }
  if (result.product) return { state: "found", product: result.product };
  return { state: result.complete ? "missing" : "failed", product: null };
}
