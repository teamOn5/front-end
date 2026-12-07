import {
  PRODUCT_CATEGORIES,
  type ProductCreateBody,
  type ProductOption,
} from "@/service/product/manage/productManagePort";

export const PRODUCT_LIMITS = {
  nameMax: 50,
  skuMax: 30,
  optionMax: 30,
  priceMax: 100_000_000,
  stockMax: 99_999,
} as const;

export type ProductDraftOption = { key: string; color: string; size: string; stock: string };

/** 화면 입력값 (숫자도 글자로 받는다) */
export type ProductDraft = {
  productName: string;
  category: string;
  sku: string;
  price: string;
  salePrice: string;
  thumbnail: { mediaId: string; url: string | null } | null;
  options: ProductDraftOption[];
};

export type ProductDraftErrors = Partial<
  Record<
    "productName" | "category" | "sku" | "price" | "salePrice" | "thumbnail" | "options",
    string
  >
>;

/** "69,000" → 69000. 숫자가 아니면 NaN */
export function parseAmount(value: string) {
  const digits = value.replace(/[,\s]/g, "");
  if (!/^\d+$/.test(digits)) return Number.NaN;
  return Number(digits);
}

/** 입력값 확인. 문제가 없으면 빈 객체 */
export function validateProductDraft(draft: ProductDraft): ProductDraftErrors {
  const errors: ProductDraftErrors = {};
  const name = draft.productName.trim();
  if (!name) errors.productName = "상품명을 입력해 주세요.";
  else if (name.length > PRODUCT_LIMITS.nameMax)
    errors.productName = `상품명은 ${PRODUCT_LIMITS.nameMax}자 이하로 입력해 주세요.`;

  if (!PRODUCT_CATEGORIES.some((item) => item.value === draft.category))
    errors.category = "카테고리를 골라 주세요.";

  const sku = draft.sku.trim();
  if (!sku) errors.sku = "관리코드를 입력해 주세요.";
  else if (sku.length > PRODUCT_LIMITS.skuMax || !/^[A-Za-z0-9-_]+$/.test(sku))
    errors.sku = "영문·숫자·-·_ 로 30자 이하만 쓸 수 있어요.";

  const price = parseAmount(draft.price);
  if (!draft.price.trim()) errors.price = "정상 판매가를 입력해 주세요.";
  else if (!Number.isFinite(price) || price <= 0 || price > PRODUCT_LIMITS.priceMax)
    errors.price = "판매가는 1원 이상 숫자로 입력해 주세요.";

  if (draft.salePrice.trim()) {
    const sale = parseAmount(draft.salePrice);
    if (!Number.isFinite(sale) || sale <= 0) errors.salePrice = "할인가는 숫자로 입력해 주세요.";
    else if (Number.isFinite(price) && sale >= price)
      errors.salePrice = "할인가는 정상 판매가보다 낮아야 해요.";
  }

  if (!draft.thumbnail) errors.thumbnail = "대표 썸네일을 올려 주세요.";

  if (draft.options.length === 0) errors.options = "옵션을 하나 이상 추가해 주세요.";
  else if (draft.options.length > PRODUCT_LIMITS.optionMax)
    errors.options = `옵션은 ${PRODUCT_LIMITS.optionMax}개까지 만들 수 있어요.`;
  else if (draft.options.some((option) => !option.color.trim() || !option.size.trim()))
    errors.options = "옵션의 색상과 사이즈를 모두 입력해 주세요.";
  else if (
    draft.options.some((option) => {
      const stock = parseAmount(option.stock);
      return !Number.isFinite(stock) || stock > PRODUCT_LIMITS.stockMax;
    })
  )
    errors.options = "초기 재고 수량은 0 이상 숫자로 입력해 주세요.";
  else {
    const keys = draft.options.map((option) => `${option.color.trim()}|${option.size.trim()}`);
    if (new Set(keys).size !== keys.length)
      errors.options = "같은 색상·사이즈 옵션이 두 번 있어요.";
  }
  return errors;
}

/** 확인을 통과한 입력값 → API 요청 본문 */
export function toProductCreateBody(draft: ProductDraft): ProductCreateBody {
  const options: ProductOption[] = draft.options.map((option) => ({
    color: option.color.trim(),
    size: option.size.trim(),
    stock: parseAmount(option.stock),
  }));
  return {
    productName: draft.productName.trim(),
    category: draft.category as ProductCreateBody["category"],
    sku: draft.sku.trim(),
    price: parseAmount(draft.price),
    salePrice: draft.salePrice.trim() ? parseAmount(draft.salePrice) : null,
    thumbnailMediaId: draft.thumbnail?.mediaId ?? "",
    options,
  };
}
