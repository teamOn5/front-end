/**
 * auth-service 오류 코드 → 화면 안내.
 * next-auth authorize 에서 던진 오류는 문자열 하나로만 화면에 온다 → "코드|메시지" 로 묶어 보낸다.
 */
export type SignUpField = "loginId" | "nickname" | "email" | "form";

const SERVER_TROUBLE = "잠시 후 다시 시도해 주세요. 서비스 연결이 원활하지 않습니다.";

/** 가입 실패 코드 → 어느 입력란에 보여 줄지 + 문구 */
export function signUpErrorFor(
  code: string,
  message: string
): { field: SignUpField; message: string } {
  switch (code) {
    case "AUTH4090":
      return { field: "loginId", message: "이미 가입된 아이디예요. 다른 아이디를 입력해 주세요." };
    case "AUTH4091":
      return { field: "nickname", message: "이미 사용 중인 닉네임이에요." };
    case "AUTH4003":
      return {
        field: "email",
        message: "이메일 인증을 먼저 완료해 주세요. (인증이 만료됐다면 다시 받아 주세요)",
      };
    case "AUTH4030":
      return { field: "form", message: "가입할 수 없는 계정 상태예요. 고객센터로 문의해 주세요." };
    case "AUTH4000":
      return { field: "form", message: "입력값을 다시 확인해 주세요." };
    case "AUTH5020":
    case "AUTH5022":
    case "AUTH5023":
      return { field: "form", message: SERVER_TROUBLE };
    default:
      return { field: "form", message: message || "회원가입에 실패했어요." };
  }
}

export function loginErrorMessage(code: string, message: string): string {
  switch (code) {
    case "AUTH4010":
      return "아이디 또는 비밀번호가 일치하지 않습니다.";
    case "AUTH4030":
      return "로그인할 수 없는 계정 상태예요. 고객센터로 문의해 주세요.";
    case "CLIENT0001":
    case "CLIENT0000":
      return SERVER_TROUBLE;
    default:
      return message || "로그인에 실패했어요.";
  }
}

export function packAuthError(code: string, message: string) {
  return `${code}|${message}`;
}

export function unpackAuthError(value: string | null | undefined): {
  code: string;
  message: string;
} {
  if (!value) return { code: "", message: "" };
  const index = value.indexOf("|");
  if (index < 0) return { code: "", message: value === "CredentialsSignin" ? "" : value };
  return { code: value.slice(0, index), message: value.slice(index + 1) };
}
