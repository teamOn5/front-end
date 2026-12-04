import type { Category } from "@/service/category/categoryPort";

/** 사이드바 CATEGORIES 가짜 목록. 실제 카테고리는 category-service 에서 바뀔 수 있다. */
export const mockCategories: Category[] = [
  { categoryId: 1, name: "아우터" },
  { categoryId: 2, name: "상의" },
  { categoryId: 3, name: "하의" },
  { categoryId: 4, name: "슈즈 / 백" },
  { categoryId: 5, name: "주얼리 / 악세서리" },
  { categoryId: 6, name: "라이프 / 리빙" },
];
