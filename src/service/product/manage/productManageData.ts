import {
  DEFAULT_SAFETY_STOCK,
  type ProductBadge,
  type ProductCategory,
  type ProductDetail,
  type ProductOption,
  type ProductSaleStatus,
} from "./productManagePort";

/** (임시) 가짜 상품 사진 */
export const productPhoto = (id: string, size = 400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${size}&h=${size}&q=80`;

const PHOTOS = [
  "1592343516109-362f7bd871aa",
  "1603400521630-9f2de124b33b",
  "1602293589930-45aad59ba3ab",
  "1664187284276-2f3254cdc7dc",
];

const BLAZER_PHOTOS = {
  main: "1593030761757-71fae45fa0e7",
  detail: "1617137968427-85924c800a22",
  look: "1507679799987-c73779587ccf",
  hanger: "1594938298603-c8148c4dae35",
};

const DEFAULT_SUMMARY = "LIVE PICK 스튜디오가 직접 검수한 시즌 아이템입니다.";

/** 새 상품 상세 설명 기본 HTML */
export function defaultDetailHtml(productName: string) {
  return `<h2>${escapeHtml(productName)}</h2><p>${DEFAULT_SUMMARY}</p><ul><li>실측 사이즈는 상세 컷을 참고해 주세요.</li><li>모니터 환경에 따라 색상이 다르게 보일 수 있어요.</li></ul>`;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type OptionSeed = [color: string, size: string, stock: number, enabled?: boolean];

function options(sku: string, seeds: OptionSeed[], safetyStock: number): ProductOption[] {
  return seeds.map(([color, size, stock, enabled = true], index) => ({
    optionId: `${sku}-OPT${String(index + 1).padStart(2, "0")}`,
    color,
    size,
    extraPrice: 0,
    stock,
    safetyStock,
    enabled,
    sku: `${sku}-${String(index + 1).padStart(2, "0")}`,
  }));
}

type DesignSeed = {
  name: string;
  sku: string;
  category: ProductCategory;
  sub: string;
  price: number;
  salePrice: number | null;
  options: OptionSeed[];
  safetyStock: number;
  badge: ProductBadge | null;
  status?: ProductSaleStatus;
  restockDate?: string;
  photo: string;
};

/** 디자인에 나온 상품 (맨 앞에 보인다) + 품절 임박 상품 */
const DESIGN_SEEDS: DesignSeed[] = [
  {
    name: "비건 레더 오버핏 자켓",
    sku: "JK-VGN-01",
    category: "OUTER",
    sub: "재킷/블레이저",
    price: 289000,
    salePrice: 245000,
    options: [
      ["블랙", "01(M)", 18],
      ["블랙", "02(L)", 24],
    ],
    safetyStock: 15,
    badge: "BARCODE_LINKED",
    photo: PHOTOS[0],
  },
  {
    name: "투턱 와이드 울 슬랙스",
    sku: "TR-PLEAT-02",
    category: "BOTTOM",
    sub: "슬랙스",
    price: 168000,
    salePrice: 142000,
    options: [
      ["차콜", "S", 0],
      ["차콜", "M", 2],
      ["네이비", "S", 0],
      ["네이비", "M", 0],
    ],
    safetyStock: 10,
    badge: "HOT_ORDER",
    photo: PHOTOS[1],
  },
  {
    name: "캐시미어 블렌드 하프집업 니트",
    sku: "KN-CSH-09",
    category: "TOP",
    sub: "니트",
    price: 195000,
    salePrice: 168000,
    options: [
      ["오트밀", "Free", 32],
      ["네이비", "Free", 26],
      ["차콜", "Free", 0, false],
      ["블랙", "Free", 0, false],
    ],
    safetyStock: 20,
    badge: "LIMITED",
    photo: PHOTOS[2],
  },
  {
    name: "실버925 스털링 볼드 시그넷 링",
    sku: "ACC-SLV-12",
    category: "ACC",
    sub: "주얼리",
    price: 98000,
    salePrice: null,
    options: [
      ["", "11호", 0],
      ["", "13호", 0],
      ["", "15호", 0],
    ],
    safetyStock: 5,
    badge: "RESTOCK_WAITING",
    status: "SOLD_OUT",
    restockDate: "2026-12-20",
    photo: PHOTOS[3],
  },
  {
    name: "릴렉스 포플린 셔츠",
    sku: "SH-PPL-07",
    category: "TOP",
    sub: "셔츠",
    price: 79000,
    salePrice: 59000,
    options: [
      ["화이트", "M", 2],
      ["화이트", "L", 0],
    ],
    safetyStock: 10,
    badge: null,
    photo: PHOTOS[1],
  },
  {
    name: "코듀로이 와이드 팬츠",
    sku: "PT-CRD-03",
    category: "BOTTOM",
    sub: "팬츠",
    price: 69000,
    salePrice: null,
    options: [
      ["브라운", "M", 3],
      ["브라운", "L", 0],
    ],
    safetyStock: 10,
    badge: null,
    photo: PHOTOS[2],
  },
  {
    name: "울 블렌드 발마칸 코트",
    sku: "CT-WBC-05",
    category: "OUTER",
    sub: "코트",
    price: 299000,
    salePrice: 239000,
    options: [
      ["카멜", "M", 4],
      ["카멜", "L", 0],
    ],
    safetyStock: 10,
    badge: null,
    photo: PHOTOS[0],
  },
];

/** 디자인 수정 화면·사용자 상세 페이지의 상품 */
function blazer(): ProductDetail {
  const sku = "MA-25-JK01";
  return {
    productId: "prod-ma25jk01",
    productCode: sku,
    productName: "아키텍처 울 싱글 블레이저",
    englishName: "Architecture Wool Single Blazer",
    sku,
    category: "OUTER",
    subCategory: "재킷/블레이저",
    summary:
      "이탈리아산 버진 울 원사를 정교한 입체 테일러링으로 설계하여 단단하면서도 부드럽게 감기는 건축적 실루엣을 구현했습니다. 절제된 라펠과 수제 혼 버튼 디테일로 클래식과 모던함을 동시에 선사합니다.",
    thumbnailUrl: productPhoto(BLAZER_PHOTOS.main),
    thumbnail: {
      mediaId: "media-ma25jk01-main",
      url: productPhoto(BLAZER_PHOTOS.main, 1200),
      caption: "100% VIRGIN WOOL MAIN",
    },
    detailImages: [
      {
        mediaId: "media-ma25jk01-detail",
        url: productPhoto(BLAZER_PHOTOS.detail, 1200),
        caption: "CRAFT & SILHOUETTE DETAIL",
      },
      {
        mediaId: "media-ma25jk01-look",
        url: productPhoto(BLAZER_PHOTOS.look, 1200),
        caption: "LOOK 01",
      },
      {
        mediaId: "media-ma25jk01-hanger",
        url: productPhoto(BLAZER_PHOTOS.hanger, 1200),
        caption: "LOOK 02",
      },
    ],
    detailHtml: `<figure><img src="${productPhoto(BLAZER_PHOTOS.detail, 1600)}" alt="블레이저 라펠과 단추 디테일"><figcaption><strong>CRAFT &amp; SILHOUETTE</strong><br>어깨선에서부터 군더더기 없이 떨어지는 직선적인 테일러링 라인과 은은한 결이 살아있는 버진 울 소재감</figcaption></figure><h3>건축적인 실루엣</h3><p>어깨 패드를 최소화하고 앞판 심지를 손으로 고정해 입었을 때 몸을 따라 자연스럽게 감기도록 만들었습니다.</p><ul><li>수제 혼 버튼</li><li>안감 큐프라 100%</li><li>내부 포켓 2개</li></ul>`,
    price: 390000,
    salePrice: 348000,
    maxPerOrder: 5,
    saleStatus: "ON_SALE",
    options: [
      ...options(
        sku,
        [
          ["차콜 그레이", "01 (S 95)", 2],
          ["차콜 그레이", "02 (M 100)", 38],
          ["차콜 그레이", "03 (L 105)", 0],
          ["매트 블랙", "01 (S 95)", 15],
          ["매트 블랙", "02 (M 100)", 24],
          ["에크루", "전 사이즈 세트", 0, false],
        ],
        5
      ),
    ],
    badge: null,
    safetyStock: 5,
    restockDate: null,
    material: "버진 울 98%, 엘라스틴 2%",
    materialNote: "Italian Virgin Wool Blend",
    origin: "대한민국",
    originNote: "인하우스 자체 아카이브 스튜디오",
    care: "드라이클리닝 권장",
    careNote: "저온 스팀 다림질 가능",
    soldCount: 142,
    conversionRate: 18.4,
    createdAt: "2025-02-10T10:00:00",
    updatedAt: "2025-02-26T14:18:00",
    updatedBy: "오너",
  };
}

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

const SUBS: Record<ProductCategory, string[]> = {
  OUTER: ["코트", "패딩/점퍼", "재킷/블레이저", "베스트"],
  TOP: ["셔츠", "니트", "티셔츠", "티셔츠"],
  BOTTOM: ["팬츠", "데님", "팬츠", "스커트"],
  ACC: ["가방", "스카프/머플러", "가방", "주얼리"],
};

const COLORS = ["블랙", "아이보리", "네이비", "차콜", "베이지"];
const SIZES: Record<ProductCategory, string[]> = {
  OUTER: ["M", "L"],
  TOP: ["M", "L"],
  BOTTOM: ["28", "30"],
  ACC: ["Free"],
};

/** 카테고리별 개수 (디자인: 아우터 32, 상의 54, 하의 38, 잡화 & 악세서리 24 = 148) */
const COUNTS: Record<ProductCategory, number> = { OUTER: 32, TOP: 54, BOTTOM: 38, ACC: 24 };

/** 디자인: 일시품절 12개 (디자인 상품 1개 + 만든 상품 11개) */
const SOLD_OUT_TARGET = 11;

/** 디자인: 총 보유 재고 3,840개 */
const TOTAL_STOCK_TARGET = 3840;

function createdAt(index: number) {
  const day = String(28 - (index % 27)).padStart(2, "0");
  const month = String(11 - Math.floor(index / 27)).padStart(2, "0");
  return `2026-${month}-${day}T10:00:00`;
}

function fromDesign(index: number, seed: DesignSeed): ProductDetail {
  return {
    productId: `prod-${String(9000 - index)}`,
    productCode: seed.sku,
    productName: seed.name,
    englishName: "",
    sku: seed.sku,
    category: seed.category,
    subCategory: seed.sub,
    summary: DEFAULT_SUMMARY,
    thumbnailUrl: productPhoto(seed.photo),
    thumbnail: {
      mediaId: `media-${9000 - index}-thumb`,
      url: productPhoto(seed.photo, 1200),
      caption: "",
    },
    detailImages: [],
    detailHtml: defaultDetailHtml(seed.name),
    price: seed.price,
    salePrice: seed.salePrice,
    maxPerOrder: 5,
    saleStatus: seed.status ?? "ON_SALE",
    options: options(seed.sku, seed.options, seed.safetyStock),
    badge: seed.badge,
    safetyStock: seed.safetyStock,
    restockDate: seed.restockDate ?? null,
    material: "상세 설명 참고",
    materialNote: "",
    origin: "대한민국",
    originNote: "",
    care: "세탁 라벨 참고",
    careNote: "",
    soldCount: 30 + ((index * 17) % 120),
    conversionRate: 6 + ((index * 3) % 14),
    createdAt: createdAt(index),
    updatedAt: createdAt(index),
    updatedBy: "오너",
  };
}

/** 쇼핑몰 하나의 가짜 상품 148개 (최신 등록순) */
export function seedSellerProducts(): ProductDetail[] {
  const list: ProductDetail[] = DESIGN_SEEDS.map((seed, index) => fromDesign(index, seed));
  list.push({ ...blazer(), createdAt: createdAt(list.length), updatedAt: "2026-11-26T14:18:00" });

  const remaining: Record<ProductCategory, number> = { ...COUNTS };
  for (const item of list) remaining[item.category] -= 1;

  const categories = Object.keys(COUNTS) as ProductCategory[];
  let index = list.length;
  let soldOut = 0;
  const generated: ProductDetail[] = [];
  while (categories.some((category) => remaining[category] > 0)) {
    for (const category of categories) {
      if (remaining[category] <= 0) continue;
      const round = COUNTS[category] - remaining[category];
      const names = NAMES[category];
      const name = `${names[round % names.length]}${round >= names.length ? ` ${Math.floor(round / names.length) + 1}` : ""}`;
      const price = 39000 + ((index * 7919) % 18) * 6000;
      const sku = `${category.slice(0, 3)}-${String(round + 20).padStart(2, "0")}${index}`;
      const isSoldOut = index % 12 === 5 && soldOut < SOLD_OUT_TARGET;
      if (isSoldOut) soldOut += 1;
      const colors = [COLORS[index % COLORS.length], COLORS[(index + 2) % COLORS.length]];
      const optionSeeds: OptionSeed[] = colors.flatMap((color) =>
        SIZES[category].map(
          (size, sizeIndex) =>
            [color, size, isSoldOut ? 0 : 6 + ((index + sizeIndex) % 9)] as OptionSeed
        )
      );
      const product = fromDesign(index, {
        name,
        sku,
        category,
        sub: SUBS[category][round % 4],
        price,
        salePrice: index % 4 === 0 ? Math.round((price * 0.9) / 100) * 100 : null,
        options: optionSeeds,
        safetyStock: DEFAULT_SAFETY_STOCK,
        badge: null,
        status: isSoldOut ? "SOLD_OUT" : "ON_SALE",
        photo: PHOTOS[index % PHOTOS.length],
      });
      generated.push(product);
      remaining[category] -= 1;
      index += 1;
    }
  }

  // 총 재고를 디자인 숫자(3,840)에 맞춘다: 판매중 상품 옵션에서 1개씩 더하거나 뺀다
  // (뺄 때는 옵션 1개 이상, 상품 합계는 안전재고 + 2개 이상 남겨서 품절 주의가 늘지 않게)
  const stockOf = (item: ProductDetail) =>
    item.options.reduce((acc, option) => acc + (option.enabled ? option.stock : 0), 0);
  const onSale = generated.filter((item) => item.saleStatus === "ON_SALE");
  let gap =
    TOTAL_STOCK_TARGET - [...list, ...generated].reduce((sum, item) => sum + stockOf(item), 0);
  for (let round = 0; gap !== 0 && round < 200; round += 1) {
    let moved = false;
    for (const item of onSale) {
      if (gap === 0) break;
      for (const option of item.options) {
        if (gap === 0) break;
        if (gap > 0) {
          option.stock += 1;
          gap -= 1;
          moved = true;
        } else if (option.stock > 1 && stockOf(item) > item.safetyStock + 2) {
          option.stock -= 1;
          gap += 1;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return [...list, ...generated];
}

/** 홈·검색에서 들어온 상품 ID 가 저장소에 없을 때 쓰는 가짜 상세 (디자인 상품) */
export function fallbackProductDetail(productId: string): ProductDetail {
  return { ...blazer(), productId };
}
