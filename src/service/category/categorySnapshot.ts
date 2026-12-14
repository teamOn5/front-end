import type { Category } from "./categoryPort";

/**
 * (임시) 비회원에게 보여 줄 실제 카테고리 사본 (2026-12-14 EC2 DB).
 * 게이트웨이가 GET /api/v1/categories 를 로그인 없이 열어 주면 이 파일은 지운다.
 */
export const categorySnapshot: Category[] = [
  {
    categoryId: 1,
    categoryUuid: "158b52c4-c794-496b-8762-b0f193ada7aa",
    parentCategoryId: null,
    name: "패션의류",
    depth: 1,
    displayOrder: 1,
  },
  {
    categoryId: 2,
    categoryUuid: "f1799929-4b74-4019-af5e-359174a05d3c",
    parentCategoryId: null,
    name: "패션잡화",
    depth: 1,
    displayOrder: 2,
  },
  {
    categoryId: 3,
    categoryUuid: "f2be19eb-a26c-4a0b-96ec-e265169246a5",
    parentCategoryId: null,
    name: "뷰티",
    depth: 1,
    displayOrder: 3,
  },
  {
    categoryId: 4,
    categoryUuid: "e4abda73-7cd5-451d-bb0c-54452e4a12cc",
    parentCategoryId: null,
    name: "식품",
    depth: 1,
    displayOrder: 4,
  },
  {
    categoryId: 5,
    categoryUuid: "c5dbf753-c7bf-4b8f-a2e0-bc57003b03d4",
    parentCategoryId: null,
    name: "생활/주방",
    depth: 1,
    displayOrder: 5,
  },
  {
    categoryId: 6,
    categoryUuid: "5c770fac-6cac-4e96-abc0-a9392ff4ffe4",
    parentCategoryId: null,
    name: "가구/인테리어",
    depth: 1,
    displayOrder: 6,
  },
  {
    categoryId: 7,
    categoryUuid: "e2a5fdc0-0510-4827-8c40-4835c9ae6396",
    parentCategoryId: null,
    name: "디지털/가전",
    depth: 1,
    displayOrder: 7,
  },
  {
    categoryId: 8,
    categoryUuid: "14f32090-51de-44fb-b2a5-526328f64cba",
    parentCategoryId: null,
    name: "스포츠/레저",
    depth: 1,
    displayOrder: 8,
  },
];
