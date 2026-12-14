import type { ReactNode } from "react";

/** 서버 API 가 없거나 응답하지 않을 때: 화면은 그대로 두고 값이 비어 있는 이유만 알린다 */
export function AdminApiNotice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[13px] text-amber-800"
    >
      {children}
    </p>
  );
}
