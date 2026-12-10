import Link from "next/link";

import { ErrorPanel, errorPanelButtonClass } from "@/components/shared/feedback/ErrorPanel";

export const metadata = { title: "페이지를 찾을 수 없어요 | LIVE PICK" };

/** 없는 주소 · notFound() — "화면이 없습니다" 안내 */
export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center">
      <ErrorPanel
        code="404"
        title="페이지를 찾을 수 없습니다"
        message={"주소가 잘못되었거나 삭제 · 이동된 화면이에요.\n입력한 주소를 다시 확인해 주세요."}
      >
        <Link href="/search" className={errorPanelButtonClass.secondary}>
          검색하러 가기
        </Link>
        <Link href="/" className={errorPanelButtonClass.primary}>
          홈으로
        </Link>
      </ErrorPanel>
    </main>
  );
}
