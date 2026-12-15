/**
 * (임시) 팀 DB 더미 상품의 categoryUuid 가 category-service 의 ID 와 달라, 카테고리를 누르면 0개가 나온다.
 * 진짜 ID 로 상품이 없을 때만 더미 상품이 쓰는 ID 로 다시 찾는다. DB 의 상품 카테고리를 고치면 이 파일은 지운다.
 * - 더미 데이터는 패션의류 · 패션잡화를 나누지 않아 둘이 같은 목록이다
 * - 생활/주방 · 가구/인테리어도 한 묶음이다
 * - 키즈 상품 묶음(dd9ce4e5-…)은 맞는 카테고리가 없어 "상품 전체"에서만 보인다
 */
const FASHION = "a44c949f-1677-4457-a28d-2a5c8430a7e5";
const LIVING = "f4bce72b-5a0c-42a7-a84b-f5af5ca764d0";

export const DUMMY_CATEGORY_UUID: Record<string, string> = {
  "158b52c4-c794-496b-8762-b0f193ada7aa": FASHION, // 패션의류
  "f1799929-4b74-4019-af5e-359174a05d3c": FASHION, // 패션잡화
  "f2be19eb-a26c-4a0b-96ec-e265169246a5": "81b5156f-bfc2-442e-8504-f1b8c6add37e", // 뷰티
  "e4abda73-7cd5-451d-bb0c-54452e4a12cc": "9fde9701-1208-4fd2-8b83-a0580ca98dd4", // 식품
  "c5dbf753-c7bf-4b8f-a2e0-bc57003b03d4": LIVING, // 생활/주방
  "5c770fac-6cac-4e96-abc0-a9392ff4ffe4": LIVING, // 가구/인테리어
  "e2a5fdc0-0510-4827-8c40-4835c9ae6396": "8eefb2ce-9c08-4357-bf16-4841343c6944", // 디지털/가전
  "14f32090-51de-44fb-b2a5-526328f64cba": "39bbfbc4-5b77-4f22-8114-3fb0397ea448", // 스포츠/레저
};
