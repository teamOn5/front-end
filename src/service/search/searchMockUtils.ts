import type { SearchPage, SearchRequest } from "./searchTypes";

/**
 * 가짜 검색 데이터용 도우미 (진짜 API 로 바뀌면 안 쓴다)
 * - keywords: 화면에는 안 나오는 검색용 단어 (예: "뷰티", "식품")
 * - popularity, createdAt: 인기순·최신순 흉내용 값
 */
export type MockSearchMeta = {
  keywords: string[];
  popularity: number;
  createdAt: string;
};

/**
 * 검색어를 띄어쓰기로 나눠 한 단어라도 들어 있으면 결과에 넣고, 정렬하고, 한 페이지만 자른다.
 * searchText: 항목에서 검색할 글자들 (제목, 브랜드, 태그 등)
 */
export function mockSearch<T>(
  data: (T & MockSearchMeta)[],
  searchText: (item: T) => string[],
  { keyword, sort, page, size }: SearchRequest
): SearchPage<T> {
  const words = keyword.toLowerCase().split(/\s+/).filter(Boolean);
  const matched = data.filter((item) => {
    const text = [...searchText(item), ...item.keywords].join(" ").toLowerCase();
    return words.some((word) => text.includes(word));
  });

  matched.sort((a, b) =>
    sort === "latest" ? b.createdAt.localeCompare(a.createdAt) : b.popularity - a.popularity
  );

  const start = page * size;
  const items = matched.slice(start, start + size).map((item) => {
    const copy: Partial<T & MockSearchMeta> = { ...item };
    delete copy.keywords;
    delete copy.popularity;
    delete copy.createdAt;
    return copy as T;
  });

  return { items, totalCount: matched.length, hasNext: start + size < matched.length };
}

/** 임시 사진 주소 (Unsplash). 진짜 API 가 나오면 응답의 이미지 URL 을 쓴다. */
export function unsplash(photoId: string, width: number) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=max&w=${width}&q=85`;
}
