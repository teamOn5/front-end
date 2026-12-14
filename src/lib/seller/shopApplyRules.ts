/**
 * 새 쇼핑몰 개설 신청 입력 규칙 (화면과 서버 액션이 같이 쓴다)
 * 길이 제한은 shop-service 요청 DTO 와 맞췄다.
 */
export const SHOP_APPLY_LIMITS = {
  shopName: 100,
  shopUrl: 30,
  shopDescription: 1000,
  shopAddress: 500,
  businessName: 100,
  representativeName: 100,
  businessAddress: 500,
  ecommerceLicenseNumber: 100,
} as const;

/** 쇼핑몰 URL: 영문 소문자·숫자·하이픈, 3~30자, 하이픈으로 시작·끝 X */
export const SHOP_URL_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/;

export function shopUrlProblem(shopUrl: string): string | null {
  if (!shopUrl) return "쇼핑몰 URL을 입력해 주세요.";
  if (!SHOP_URL_PATTERN.test(shopUrl)) {
    return "영문 소문자, 숫자, 하이픈(-)으로 3~30자 입력해 주세요.";
  }
  return null;
}

/** 숫자만 남긴 사업자등록번호를 000-00-00000 모양으로 */
export function formatBusinessNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
}

/**
 * 사업자등록번호 검증번호(마지막 자리) 계산이 맞는지. 국세청 진위확인은 아니다.
 * 가중치 1,3,7,1,3,7,1,3,5 를 곱해 더하고, 9번째 자리×5 의 십의 자리를 더한 뒤 10 에서 뺀 값.
 */
export function isValidBusinessNumber(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 10) return false;
  const weights = [1, 3, 7, 1, 3, 7, 1, 3, 5];
  const numbers = digits.split("").map(Number);
  let sum = weights.reduce((total, weight, index) => total + weight * numbers[index], 0);
  sum += Math.floor((numbers[8] * 5) / 10);
  return (10 - (sum % 10)) % 10 === numbers[9];
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;
