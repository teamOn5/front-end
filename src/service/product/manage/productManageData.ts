import type { ProductCategory, ProductSaleStatus, SellerProduct } from "./productManagePort";

/** (임시) 가짜 상품 사진 */
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=200&h=200&q=80`;

const PHOTOS = [
  "1592343516109-362f7bd871aa",
  "1603400521630-9f2de124b33b",
  "1602293589930-45aad59ba3ab",
  "1664187284276-2f3254cdc7dc",
];

type Seed = [
  name: string,
  sku: string,
  category: ProductCategory,
  price: number,
  rate: number,
  stock: number,
];

/** 디자인에 나온 상품 + 품절 임박 상품 (맨 앞에 보인다) */
const DESIGN_SEEDS: Seed[] = [
  ["비건 레더 오버핏 자켓", "SKU-2025-VLB01", "OUTER", 148000, 15, 42],
  ["투턱 와이드 울 슬랙스", "SKU-2025-WTS04", "BOTTOM", 89000, 0, 1],
  ["캐시미어 블렌드 하프집업 니트", "SKU-2025-KN092", "TOP", 124400, 10, 26],
  ["실버925 스털링 볼드 시그넷 링", "SKU-2025-ACC12", "ACC", 54000, 0, 18],
  ["릴렉스 포플린 셔츠", "SKU-2025-RPS07", "TOP", 59000, 0, 2],
  ["코듀로이 와이드 팬츠", "SKU-2025-CWP03", "BOTTOM", 69000, 0, 3],
  ["울 블렌드 발마칸 코트", "SKU-2025-WBC05", "OUTER", 239000, 20, 4],
];

const NAMES: Record<ProductCategory, string[]> = {
  OUTER: ["싱글 브레스트 울 코트", "나일론 후드 파카", "데님 트러커 자켓", "퀼팅 라이너 베스트"],
  TOP: [
    "오가닉 코튼 오버핏 셔츠",
    "램스울 크루넥 니트",
    "헤비웨이트 코튼 크루넥",
    "스트라이프 롱슬리브",
  ],
  BOTTOM: ["원턱 테이퍼드 치노", "세미 와이드 데님", "밴딩 조거 팬츠", "플리츠 미디 스커트"],
  ACC: ["카프스킨 미니멀 크로스백", "울 캐시미어 머플러", "레더 카드 지갑", "볼드 체인 브레이슬릿"],
};

/** 카테고리별 개수 (디자인: 아우터 42, 상의 56, 하의 31, 잡화/액세서리 19 = 148) */
const COUNTS: Record<ProductCategory, number> = { OUTER: 42, TOP: 56, BOTTOM: 31, ACC: 19 };

const PREFIX: Record<ProductCategory, string> = {
  OUTER: "OUT",
  TOP: "TOP",
  BOTTOM: "BTM",
  ACC: "ACC",
};

function product(index: number, seed: Seed, status?: ProductSaleStatus): SellerProduct {
  const [productName, sku, category, price, rate, stock] = seed;
  const day = String(28 - (index % 27)).padStart(2, "0");
  const month = String(11 - Math.floor(index / 27)).padStart(2, "0");
  return {
    productId: `prod-${String(9000 - index)}`,
    productName,
    sku,
    category,
    thumbnailMediaId: null,
    thumbnailUrl: photo(PHOTOS[index % PHOTOS.length]),
    price,
    salePrice: rate > 0 ? Math.round((price * (100 - rate)) / 100 / 100) * 100 : null,
    totalStock: stock,
    saleStatus: status ?? (stock === 0 ? "SOLD_OUT" : "ON_SALE"),
    createdAt: `2026-${month}-${day}T10:00:00`,
  };
}

/** 쇼핑몰 하나의 가짜 상품 148개 (최신 등록순) */
export function seedSellerProducts(): SellerProduct[] {
  const list: SellerProduct[] = DESIGN_SEEDS.map((seed, index) => product(index, seed));
  const remaining: Record<ProductCategory, number> = { ...COUNTS };
  for (const [, , category] of DESIGN_SEEDS) remaining[category] -= 1;

  const categories = Object.keys(COUNTS) as ProductCategory[];
  let index = list.length;
  while (categories.some((category) => remaining[category] > 0)) {
    for (const category of categories) {
      if (remaining[category] <= 0) continue;
      const names = NAMES[category];
      const round = COUNTS[category] - remaining[category];
      const name = `${names[round % names.length]}${round >= names.length ? ` ${Math.floor(round / names.length) + 1}` : ""}`;
      const price = 39000 + ((index * 7919) % 18) * 6000;
      const stock = index % 23 === 0 ? 0 : 8 + ((index * 37) % 90);
      const sku = `SKU-2025-${PREFIX[category]}${String(round + 20).padStart(2, "0")}`;
      list.push(product(index, [name, sku, category, price, index % 4 === 0 ? 10 : 0, stock]));
      remaining[category] -= 1;
      index += 1;
    }
  }
  return list;
}
