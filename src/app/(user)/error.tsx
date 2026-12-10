"use client";

import { RouteErrorView } from "@/components/shared/feedback/RouteErrorView";

/** 이 아래 화면을 그리다 오류가 나면 보여 준다 (레이아웃 · 헤더는 그대로 남는다) */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteErrorView error={error} retry={retry} />;
}
