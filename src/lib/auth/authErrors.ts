/**
 * auth-service 오류 코드 → 화면 안내.
 * next-auth authorize 에서 던진 오류는 문자열 하나로만 화면에 온다 → "코드|메시지|필드" 로 묶어 보낸다.
 * 코드표: auth-service AuthErrorCode · 게이트웨이 GatewayErrorCode · common-module CommonErrorCode
 */
import { apiErrorMessage } from "@/lib/api/apiErrors";

export type SignUpField =
  "loginId" | "password" | "nickname" | "displayName" | "contact" | "email" | "form";

const SIGN_UP_FIELDS: SignUpField[] = [
  "loginId",
  "password",
  "nickname",
  "displayName",
  "contact",
  "email",
];

const SERVER_TROUBLE = "잠시 후 다시 시도해 주세요. 서비스 연결이 원활하지 않습니다.";

/**
 * 가입 실패 코드 → 어느 입력란에 보여 줄지 + 문구.
 * field 는 COMMON4000(입력값 오류)일 때 백엔드 errors[0].field 다.
 */
export function signUpErrorFor(
  code: string,
  message: string,
  field?: string
): { field: SignUpField; message: string } {
  switch (code) {
    case "AUTH4090":
      return { field: "loginId", message: "이미 가입된 아이디예요. 다른 아이디를 입력해 주세요." };
    case "AUTH4091":
      return { field: "nickname", message: "이미 사용 중인 닉네임이에요." };
    case "AUTH4092":
      return { field: "email", message: "이미 가입된 이메일이에요. 아이디 찾기를 이용해 주세요." };
    case "AUTH4003":
      return {
        field: "email",
        message: "이메일 인증을 먼저 완료해 주세요. (인증이 만료됐다면 다시 받아 주세요)",
      };
    case "AUTH4030":
      return { field: "form", message: "가입할 수 없는 계정 상태예요. 고객센터로 문의해 주세요." };
    case "COMMON4000":
    case "AUTH4000": {
      // 백엔드 검증 문구는 사용자에게 그대로 보여 주는 문장이다
      const target = field === "emailVerificationToken" ? "email" : field;
      if (target && (SIGN_UP_FIELDS as string[]).includes(target)) {
        return { field: target as SignUpField, message: message || "입력값을 다시 확인해 주세요." };
      }
      return { field: "form", message: message || "입력값을 다시 확인해 주세요." };
    }
    case "AUTH5020":
    case "AUTH5022":
    case "AUTH5023":
      return { field: "form", message: SERVER_TROUBLE };
    default:
      return { field: "form", message: apiErrorMessage(code, message, "회원가입에 실패했어요.") };
  }
}

export function loginErrorMessage(code: string, message: string): string {
  switch (code) {
    case "AUTH4010":
      return "아이디 또는 비밀번호가 일치하지 않습니다.";
    case "AUTH4030":
      return "로그인할 수 없는 계정 상태예요. 고객센터로 문의해 주세요.";
    default:
      return apiErrorMessage(code, message, "로그인에 실패했어요.");
  }
}

export function packAuthError(code: string, message: string, field?: string | null) {
  return `${code}|${message}|${field ?? ""}`;
}

export function unpackAuthError(value: string | null | undefined): {
  code: string;
  message: string;
  field: string;
} {
  if (!value) return { code: "", message: "", field: "" };
  const parts = value.split("|");
  if (parts.length < 2) {
    return { code: "", message: value === "CredentialsSignin" ? "" : value, field: "" };
  }
  const [code, ...rest] = parts;
  // 메시지 안에 | 가 있어도 마지막 칸만 필드로 본다
  const field = rest.length > 1 ? (rest.pop() ?? "") : "";
  return { code, message: rest.join("|"), field };
}
