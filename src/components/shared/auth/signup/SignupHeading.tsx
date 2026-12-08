import type { SignUpRole } from "@/service/auth/authPort";

/** 회원가입 (Sign Up) 제목 + 안내 */
export function SignupHeading({ role }: { role: SignUpRole }) {
  return (
    <div className="mb-8 text-center sm:mb-9">
      <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-primary sm:text-[34px]">
        {role === "SELLER" ? "판매자 회원가입 (Sign Up)" : "회원가입 (Sign Up)"}
      </h1>
      <p className="mt-3 text-sm leading-6 break-keep text-neutral-500 sm:text-base">
        라이브 커머스와 숏폼 쇼핑의 시작, 회원 유형을 선택하여 맞춤형 서비스를 이용해 보세요.
      </p>
    </div>
  );
}
