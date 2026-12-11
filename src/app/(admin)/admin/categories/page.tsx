import { connection } from "next/server";
import { Suspense } from "react";

import { CategoryManagement } from "@/components/admin/categories/CategoryManagement";
import { AdminApiNotice } from "@/components/admin/common/AdminApiNotice";
import { AdminPage, AdminPageTitle, AdminSkeleton } from "@/components/admin/common/adminUi";
import { readSession } from "@/lib/session";
import { adminCategoryService } from "@/service/category/admin";

export const metadata = { title: "카테고리 관리 | LIVE PICK ADMIN" };

/** 카테고리 관리 (디자인 없음: 관리자 화면 톤). category-service 관리자 API */
export default function Page() {
  return (
    <AdminPage>
      <div className="flex flex-col gap-6">
        <AdminPageTitle
          title="카테고리 관리"
          description="상품·쇼핑몰·사이드바에 쓰이는 카테고리를 등록하고 순서와 사용 여부를 관리합니다."
        />
        <Suspense fallback={<AdminSkeleton />}>
          <CategoriesContent />
        </Suspense>
      </div>
    </AdminPage>
  );
}

async function CategoriesContent() {
  const session = await readSession();
  await connection();
  const response = await adminCategoryService().getCategories(session?.accessToken ?? null);
  return (
    <div className="flex flex-col gap-5">
      {!response.data && (
        <AdminApiNotice>
          카테고리 서버가 응답하지 않아 목록이 0 건으로 보여요. ({response.status})
        </AdminApiNotice>
      )}
      <CategoryManagement initial={response.data ?? []} />
    </div>
  );
}
