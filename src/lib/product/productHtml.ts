import sanitizeHtml from "sanitize-html";

/**
 * 상품 상세 설명 HTML 규칙 (판매자 수정 화면 → 저장, 사용자 상세 페이지 → 보여 주기)
 * - 저장할 때(서버 액션)와 보여 줄 때(서버 컴포넌트) 모두 이 함수로 걸러낸다. 브라우저 입력은 믿지 않는다.
 * - 허용: 제목(h2·h3), 문단, 굵게·기울임·밑줄·취소선, 목록, 인용, 구분선, 링크(https·mailto), 이미지(https), figure.
 * - script·style·iframe·on* 이벤트·class·style 속성은 모두 지운다.
 * - 본문 이미지는 <img data-media-id="UUID"> (공통 미디어 업로드로 받은 product-service mediaId).
 *   주소(src)가 https 가 아니면(내 컴퓨터 미리보기 blob: 등) 저장할 때 src 만 지우고 mediaId 는 남긴다.
 */

export const PRODUCT_HTML_MAX = 50_000;

const BASE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "h2",
    "h3",
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "ul",
    "ol",
    "li",
    "blockquote",
    "hr",
    "a",
    "img",
    "figure",
    "figcaption",
    "span",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "data-media-id"],
    span: ["data-media-placeholder"],
  },
  allowedSchemes: ["https", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" },
    }),
    img: (tagName, attribs) => {
      const src = attribs.src?.startsWith("https://") ? attribs.src : undefined;
      const mediaId = /^[\w-]{1,80}$/.test(attribs["data-media-id"] ?? "")
        ? attribs["data-media-id"]
        : undefined;
      return {
        tagName,
        attribs: {
          ...(src ? { src } : {}),
          ...(mediaId ? { "data-media-id": mediaId } : {}),
          alt: (attribs.alt ?? "").slice(0, 120),
        },
      };
    },
  },
  // 주소도 mediaId 도 없는 이미지는 버린다
  exclusiveFilter: (frame) =>
    frame.tag === "img" && !frame.attribs.src && !frame.attribs["data-media-id"],
};

/** 저장할 HTML 로 정리한다 */
export function sanitizeProductHtml(html: string) {
  return sanitizeHtml(html, BASE_OPTIONS).trim();
}

/**
 * 보여 줄 HTML 로 정리한다.
 * 주소가 없는 이미지(가짜 업로드처럼 아직 파일 주소를 못 받은 경우)는 "이미지 준비 중" 자리로 바꾼다.
 */
export function renderProductHtml(html: string) {
  return sanitizeHtml(html, {
    ...BASE_OPTIONS,
    exclusiveFilter: undefined,
    transformTags: {
      ...BASE_OPTIONS.transformTags,
      img: (tagName, attribs): sanitizeHtml.Tag => {
        const src = attribs.src?.startsWith("https://") ? attribs.src : undefined;
        if (!src) {
          return {
            tagName: "span",
            attribs: { "data-media-placeholder": "true" },
            text: "이미지 준비 중",
          };
        }
        return { tagName, attribs: { src, alt: (attribs.alt ?? "").slice(0, 120) } };
      },
    },
  });
}

/** HTML 안 본문 이미지 mediaId 목록 (중복 없이, 나온 순서대로) */
export function contentMediaIdsOf(html: string) {
  const ids = new Set<string>();
  for (const match of html.matchAll(/data-media-id="([\w-]{1,80})"/g)) ids.add(match[1]);
  return [...ids];
}

/** 글자만 남겼을 때 비었는지 (이미지가 있으면 비지 않은 것) */
export function isProductHtmlEmpty(html: string) {
  if (/<img\b/i.test(html)) return false;
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).trim().length === 0;
}
