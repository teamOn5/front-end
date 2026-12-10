import { passwordChecks, passwordStrength, STRENGTH_LABELS } from "@/lib/auth/authRules";
import { cn } from "@/lib/cn";

import { AuthIcon } from "../AuthIcon";

/** 비밀번호 보안 강도 4칸 막대 + 조건 체크 목록 */
export function PasswordStrength({ password }: { password: string }) {
  const level = passwordStrength(password);
  const checks = passwordChecks(password);
  const items = [
    { ok: checks.length, label: "8자 이상" },
    { ok: checks.mixedCase, label: "영문 대소문자 조합" },
    { ok: checks.digitSymbol, label: "숫자 및 특수기호 포함" },
    { ok: checks.kindCount >= 3, label: "3종류 이상 조합" },
  ];

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>비밀번호 보안 강도</span>
        <span className={cn("font-medium", level >= 3 ? "text-primary" : "text-neutral-500")}>
          {STRENGTH_LABELS[level] || "입력 전"}
        </span>
      </div>
      <div className="mt-1.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              "h-1 rounded-full transition-colors",
              step <= level ? (level <= 1 ? "bg-danger" : "bg-primary") : "bg-neutral-200"
            )}
          />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px]">
        {items.map((item) => (
          <li
            key={item.label}
            className={cn("flex items-center gap-1", item.ok ? "text-primary" : "text-neutral-400")}
          >
            <AuthIcon name="check" size={13} strokeWidth={2.4} />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
