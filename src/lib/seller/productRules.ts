import {
  DEFAULT_SAFETY_STOCK,
  PRODUCT_CATEGORIES,
  PRODUCT_SALE_STATUS_LABEL,
  PRODUCT_SUB_CATEGORIES,
  type ProductCategory,
  type ProductDetail,
  type ProductSaleStatus,
  type ProductSaveBody,
} from "@/service/product/manage/productManagePort";

export const PRODUCT_LIMITS = {
  nameMax: 50,
  summaryMax: 200,
  optionMax: 60,
  optionValueMax: 20,
  priceMax: 100_000_000,
  stockMax: 99_999,
  maxPerOrderMax: 99,
  detailImageMax: 10,
} as const;

/** 이미지 하나 (공통 미디어 업로드 결과) */
export type DraftImage = { mediaId: string; url: string | null };

export type ProductDraftOption = {
  /** 화면용 key (React) */
  key: string;
  /** 수정 화면에서 기존 옵션이면 ID */
  optionId?: string;
  color: string;
  size: string;
  extraPrice: string;
  stock: string;
  safetyStock: string;
  enabled: boolean;
};

/** 화면 입력값 (숫자도 글자로 받는다) */
export type ProductDraft = {
  productName: string;
  category: string;
  subCategory: string;
  summary: string;
  saleStatus: ProductSaleStatus;
  price: string;
  salePrice: string;
  maxPerOrder: string;
  safetyStock: string;
  thumbnail: DraftImage | null;
  detailImages: DraftImage[];
  /** 상세 설명 HTML (서버에서 다시 걸러낸다) */
  detailHtml: string;
  options: ProductDraftOption[];
};

export type ProductDraftField =
  | "productName"
  | "category"
  | "summary"
  | "saleStatus"
  | "price"
  | "salePrice"
  | "maxPerOrder"
  | "safetyStock"
  | "thumbnail"
  | "detailImages"
  | "detailHtml"
  | "options";

export type ProductDraftErrors = Partial<Record<ProductDraftField, string>>;

/** "69,000" → 69000. 숫자가 아니면 NaN */
export function parseAmount(value: string) {
  const digits = value.replace(/[,\s]/g, "");
  if (!/^\d+$/.test(digits)) return Number.NaN;
  return Number(digits);
}

/** 69000 → "69,000" (빈 값은 그대로) */
export function formatAmountInput(value: string) {
  const amount = parseAmount(value);
  return Number.isFinite(amount) ? amount.toLocaleString("ko-KR") : value.replace(/[^\d]/g, "");
}

let keySeed = 0;
export function newOptionKey() {
  keySeed += 1;
  return `opt-${Date.now().toString(36)}-${keySeed}`;
}

export function emptyProductDraft(category: ProductCategory | "" = ""): ProductDraft {
  return {
    productName: "",
    category,
    subCategory: category ? (PRODUCT_SUB_CATEGORIES[category][0] ?? "") : "",
    summary: "",
    saleStatus: "ON_SALE",
    price: "",
    salePrice: "",
    maxPerOrder: "5",
    safetyStock: String(DEFAULT_SAFETY_STOCK),
    thumbnail: null,
    detailImages: [],
    detailHtml: "",
    options: [],
  };
}

/** 수정 화면 첫 값 */
export function draftFromProduct(product: ProductDetail): ProductDraft {
  return {
    productName: product.productName,
    category: product.category,
    subCategory: product.subCategory,
    summary: product.summary,
    saleStatus: product.saleStatus,
    price: product.price.toLocaleString("ko-KR"),
    salePrice: product.salePrice ? product.salePrice.toLocaleString("ko-KR") : "",
    maxPerOrder: String(product.maxPerOrder),
    safetyStock: String(product.safetyStock),
    thumbnail: { mediaId: product.thumbnail.mediaId, url: product.thumbnail.url },
    detailImages: product.detailImages.map((image) => ({ mediaId: image.mediaId, url: image.url })),
    detailHtml: product.detailHtml,
    options: product.options.map((option) => ({
      key: option.optionId,
      optionId: option.optionId,
      color: option.color,
      size: option.size,
      extraPrice: String(option.extraPrice),
      stock: String(option.stock),
      safetyStock: String(option.safetyStock),
      enabled: option.enabled,
    })),
  };
}

/** 조합마다 같은 key (서버·브라우저 첫 화면이 같아야 해서 시각·난수를 쓰지 않는다) */
export function comboKey(color: string, size: string) {
  let hash = 5381;
  for (const char of `${color}|${size}`) hash = ((hash << 5) + hash + char.charCodeAt(0)) >>> 0;
  return `opt-${hash.toString(36)}`;
}

/** 색상 × 사이즈 조합 만들기. 이미 있는 조합은 입력값을 그대로 둔다 */
export function combineOptions(
  colors: string[],
  sizes: string[],
  current: ProductDraftOption[],
  defaults: { stock: string; safetyStock: string }
): ProductDraftOption[] {
  const colorList = colors.length > 0 ? colors : [""];
  const sizeList = sizes.length > 0 ? sizes : [""];
  if (colors.length === 0 && sizes.length === 0) return [];
  return colorList.flatMap((color) =>
    sizeList.map((size) => {
      const found = current.find((option) => option.color === color && option.size === size);
      return (
        found ?? {
          key: comboKey(color, size),
          color,
          size,
          extraPrice: "0",
          stock: defaults.stock,
          safetyStock: defaults.safetyStock,
          enabled: true,
        }
      );
    })
  );
}

function isWhole(value: string, max: number) {
  const amount = parseAmount(value);
  return Number.isFinite(amount) && amount <= max;
}

/** 입력값 확인. 문제가 없으면 빈 객체 */
export function validateProductDraft(draft: ProductDraft): ProductDraftErrors {
  const errors: ProductDraftErrors = {};
  const name = draft.productName.trim();
  if (!name) errors.productName = "상품명을 입력해 주세요.";
  else if (name.length > PRODUCT_LIMITS.nameMax)
    errors.productName = `상품명은 ${PRODUCT_LIMITS.nameMax}자 이하로 입력해 주세요.`;

  // 저장돼 있던 상품은 분류가 비어 올 수 있다 (백엔드 분류와 화면 분류가 아직 안 맞는다)
  const keepsCategory = !draft.category && draft.options.some((option) => option.optionId);
  if (!keepsCategory && !PRODUCT_CATEGORIES.some((item) => item.value === draft.category))
    errors.category = "카테고리를 골라 주세요.";

  if (draft.summary.trim().length > PRODUCT_LIMITS.summaryMax)
    errors.summary = `간략 설명은 ${PRODUCT_LIMITS.summaryMax}자 이하로 입력해 주세요.`;

  if (!(draft.saleStatus in PRODUCT_SALE_STATUS_LABEL))
    errors.saleStatus = "판매 상태를 골라 주세요.";

  const price = parseAmount(draft.price);
  if (!draft.price.trim()) errors.price = "정가를 입력해 주세요.";
  else if (!Number.isFinite(price) || price <= 0 || price > PRODUCT_LIMITS.priceMax)
    errors.price = "정가는 1원 이상 숫자로 입력해 주세요.";

  if (draft.salePrice.trim()) {
    const sale = parseAmount(draft.salePrice);
    if (!Number.isFinite(sale) || sale <= 0) errors.salePrice = "판매가는 숫자로 입력해 주세요.";
    else if (Number.isFinite(price) && sale > price)
      errors.salePrice = "판매가는 정가보다 높을 수 없어요.";
  }

  const maxPerOrder = parseAmount(draft.maxPerOrder);
  if (
    !Number.isFinite(maxPerOrder) ||
    maxPerOrder < 1 ||
    maxPerOrder > PRODUCT_LIMITS.maxPerOrderMax
  )
    errors.maxPerOrder = `1회 최대 구매 수량은 1~${PRODUCT_LIMITS.maxPerOrderMax}개로 입력해 주세요.`;

  if (!isWhole(draft.safetyStock, PRODUCT_LIMITS.stockMax))
    errors.safetyStock = "안전재고는 0 이상 숫자로 입력해 주세요.";

  if (!draft.thumbnail) errors.thumbnail = "대표 썸네일을 올려 주세요.";
  if (draft.detailImages.length > PRODUCT_LIMITS.detailImageMax)
    errors.detailImages = `상세 컷은 ${PRODUCT_LIMITS.detailImageMax}장까지 올릴 수 있어요.`;

  if (draft.options.length === 0) errors.options = "옵션을 하나 이상 만들어 주세요.";
  else if (draft.options.length > PRODUCT_LIMITS.optionMax)
    errors.options = `옵션 조합은 ${PRODUCT_LIMITS.optionMax}개까지 만들 수 있어요.`;
  else if (draft.options.some((option) => !option.color.trim() && !option.size.trim()))
    errors.options = "옵션의 색상이나 사이즈를 입력해 주세요.";
  else if (
    draft.options.some(
      (option) =>
        option.color.length > PRODUCT_LIMITS.optionValueMax ||
        option.size.length > PRODUCT_LIMITS.optionValueMax
    )
  )
    errors.options = `옵션 값은 ${PRODUCT_LIMITS.optionValueMax}자 이하로 입력해 주세요.`;
  else if (
    draft.options.some(
      (option) =>
        !isWhole(option.stock, PRODUCT_LIMITS.stockMax) ||
        !isWhole(option.safetyStock, PRODUCT_LIMITS.stockMax) ||
        !isWhole(option.extraPrice, PRODUCT_LIMITS.priceMax)
    )
  )
    errors.options = "재고·안전재고·추가금액은 0 이상 숫자로 입력해 주세요.";
  else {
    const keys = draft.options.map((option) => `${option.color.trim()}|${option.size.trim()}`);
    if (new Set(keys).size !== keys.length)
      errors.options = "같은 색상·사이즈 옵션이 두 번 있어요.";
  }
  return errors;
}

/** 확인을 통과한 입력값 → API 요청 본문 (detailHtml·contentMediaIds 는 서버에서 정리해 넣는다) */
export function toProductSaveBody(
  draft: ProductDraft,
  html: { detailHtml: string; contentMediaIds: string[] }
): ProductSaveBody {
  const category = draft.category as ProductCategory;
  const subs = PRODUCT_SUB_CATEGORIES[category];
  return {
    productName: draft.productName.trim(),
    category,
    subCategory: subs.includes(draft.subCategory) ? draft.subCategory : (subs[0] ?? ""),
    summary: draft.summary.trim(),
    saleStatus: draft.saleStatus,
    price: parseAmount(draft.price),
    salePrice: draft.salePrice.trim() ? parseAmount(draft.salePrice) : null,
    maxPerOrder: parseAmount(draft.maxPerOrder),
    safetyStock: parseAmount(draft.safetyStock),
    thumbnailMediaId: draft.thumbnail?.mediaId ?? "",
    detailImageMediaIds: draft.detailImages.map((image) => image.mediaId),
    detailHtml: html.detailHtml,
    contentMediaIds: html.contentMediaIds,
    options: draft.options.map((option) => ({
      ...(option.optionId ? { optionId: option.optionId } : {}),
      color: option.color.trim(),
      size: option.size.trim(),
      extraPrice: parseAmount(option.extraPrice),
      stock: parseAmount(option.stock),
      safetyStock: parseAmount(option.safetyStock),
      enabled: option.enabled,
    })),
  };
}

/** 할인율·차액 (화면 실시간 산정) */
export function priceGap(draft: Pick<ProductDraft, "price" | "salePrice">) {
  const price = parseAmount(draft.price);
  const sale = parseAmount(draft.salePrice);
  if (!Number.isFinite(price) || !Number.isFinite(sale) || sale >= price || price <= 0)
    return { rate: 0, diff: 0 };
  return { rate: Math.round(((price - sale) / price) * 100), diff: price - sale };
}
