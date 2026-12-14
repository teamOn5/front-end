import { EMAIL_PATTERN, PHONE_PATTERN, shopUrlProblem } from "@/lib/seller/shopApplyRules";
import type { OperatingStatus, ShopSettingsExtras } from "@/service/shop/settings/shopSettingsPort";

/**
 * 스토어 정보 수정 입력 규칙 (화면과 서버 액션이 같이 쓴다)
 * 길이 제한은 shop-service 요청 DTO 에 맞췄다. 한 줄 소개 120자는 디자인 기준.
 */
export const SHOP_SETTINGS_LIMITS = {
  shopName: 100,
  shopDescription: 120,
  customerServicePhone: 30,
  customerServiceEmail: 255,
  customerServiceHours: 100,
  /** 배송비 입력 최대 (원) */
  maxFee: 1_000_000,
} as const;

/** 업로드한 이미지 하나. url 은 저장된 파일 주소 (방금 올린 파일은 화면이 내 컴퓨터 미리보기로 보여 준다) */
export type DraftMedia = { mediaId: string | null; url: string | null };

/** 화면에서 서버 액션으로 보내는 수정 내용 전체 */
export type ShopSettingsDraft = {
  shopName: string;
  shopDescription: string;
  shopUrl: string;
  /** 영업/휴업. 심사 대기·운영 정지면 바꿀 수 없어서 null */
  operatingStatus: OperatingStatus | null;
  /** 로고·배너 파일 (mediaId 는 업로드 완료 때 받은 값. 지우면 null) */
  logo: DraftMedia;
  banner: DraftMedia;
  customerServicePhone: string;
  customerServiceEmail: string;
  extras: ShopSettingsExtras;
};

export type ShopSettingsField =
  | "shopName"
  | "shopDescription"
  | "shopUrl"
  | "categoryId"
  | "baseFee"
  | "freeThreshold"
  | "remoteExtraFee"
  | "returnZipCode"
  | "returnAddress"
  | "customerServicePhone"
  | "customerServiceEmail"
  | "customerServiceHours";

export type ShopSettingsErrors = Partial<Record<ShopSettingsField, string>>;

function feeProblem(value: number, label: string): string | null {
  if (!Number.isInteger(value) || value < 0) return `${label}은 0원 이상 숫자로 입력해 주세요.`;
  if (value > SHOP_SETTINGS_LIMITS.maxFee) return `${label}은 100만 원 이하로 입력해 주세요.`;
  return null;
}

/**
 * 틀린 칸만 담아서 돌려준다. 빈 객체면 통과.
 * saved 를 주면 손대지 않은 값은 검사하지 않는다 (백엔드에 없는 설정이 비어 있거나
 * 기존 쇼핑몰 URL 형식이 달라도 다른 항목은 저장할 수 있어야 한다).
 */
export function validateShopSettings(
  draft: ShopSettingsDraft,
  saved?: { shopUrl: string | null; extras: ShopSettingsExtras }
): ShopSettingsErrors {
  const errors: ShopSettingsErrors = {};
  const set = (field: ShopSettingsField, message: string | null) => {
    if (message) errors[field] = message;
  };

  const name = draft.shopName.trim();
  set("shopName", !name ? "스토어 명칭을 입력해 주세요." : null);
  if (name.length > SHOP_SETTINGS_LIMITS.shopName) {
    set("shopName", `스토어 명칭은 ${SHOP_SETTINGS_LIMITS.shopName}자 이하로 입력해 주세요.`);
  }
  if (draft.shopDescription.length > SHOP_SETTINGS_LIMITS.shopDescription) {
    set(
      "shopDescription",
      `한 줄 소개는 ${SHOP_SETTINGS_LIMITS.shopDescription}자 이하로 입력해 주세요.`
    );
  }
  if (!saved || draft.shopUrl !== (saved.shopUrl ?? "")) {
    set("shopUrl", shopUrlProblem(draft.shopUrl));
  }

  const extrasChanged = !saved || JSON.stringify(draft.extras) !== JSON.stringify(saved.extras);
  if (extrasChanged) {
    set("categoryId", draft.extras.categoryId === null ? "대표 카테고리를 골라 주세요." : null);
  }

  const { shipping } = draft.extras;
  if (extrasChanged) {
    set("baseFee", feeProblem(shipping.baseFee, "기본 배송비"));
    set("freeThreshold", feeProblem(shipping.freeThreshold, "무료배송 조건 금액"));
    set("remoteExtraFee", feeProblem(shipping.remoteExtraFee, "추가 운임"));
    set(
      "returnZipCode",
      /^\d{5}$/.test(shipping.returnZipCode) ? null : "우편번호 5자리를 입력해 주세요."
    );
    set("returnAddress", shipping.returnAddress.trim() ? null : "반품지 주소를 입력해 주세요.");
  }

  const phone = draft.customerServicePhone.trim();
  set(
    "customerServicePhone",
    !phone
      ? "고객센터 전화번호를 입력해 주세요."
      : !PHONE_PATTERN.test(phone)
        ? "전화번호 형식을 확인해 주세요. 예: 02-541-9820"
        : null
  );
  const email = draft.customerServiceEmail.trim();
  set(
    "customerServiceEmail",
    !email
      ? "고객 문의 이메일을 입력해 주세요."
      : !EMAIL_PATTERN.test(email) || email.length > SHOP_SETTINGS_LIMITS.customerServiceEmail
        ? "이메일 형식을 확인해 주세요."
        : null
  );
  const hours = draft.extras.customerServiceHours.trim();
  set(
    "customerServiceHours",
    !extrasChanged
      ? null
      : !hours
        ? "운영 시간을 입력해 주세요."
        : hours.length > SHOP_SETTINGS_LIMITS.customerServiceHours
          ? `운영 시간은 ${SHOP_SETTINGS_LIMITS.customerServiceHours}자 이하로 입력해 주세요.`
          : null
  );

  return errors;
}

/** 화면에서 위에서부터 이 순서로 첫 에러 칸에 초점을 준다 */
export const SHOP_SETTINGS_FIELD_ORDER: ShopSettingsField[] = [
  "shopName",
  "shopUrl",
  "shopDescription",
  "categoryId",
  "baseFee",
  "freeThreshold",
  "remoteExtraFee",
  "returnZipCode",
  "returnAddress",
  "customerServicePhone",
  "customerServiceEmail",
  "customerServiceHours",
];
