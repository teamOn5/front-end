/**
 * 브라우저용 상세 HTML 정리 (판매자 수정 화면의 미리보기 · 편집기 되돌리기 전용).
 * "HTML 코드" 칸에 판매자가 직접 친 HTML 을 화면에 넣기 전에 위험한 것을 지운다.
 * 저장할 때와 사용자 화면에 보여 줄 때는 서버가 lib/product/productHtml.ts 로 다시 걸러낸다.
 * 규칙은 productHtml.ts 와 같다 (허용 태그 · 속성, https 링크/이미지). 미리보기라 blob: 이미지도 허용.
 */

const ALLOWED_TAGS = new Set([
  "H2",
  "H3",
  "P",
  "BR",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "S",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "HR",
  "A",
  "IMG",
  "FIGURE",
  "FIGCAPTION",
  "SPAN",
]);

/** 내용째 버리는 태그 (글자도 남기지 않는다) */
const DROP_WITH_CONTENT = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "TEMPLATE",
  "NOSCRIPT",
  "SVG",
  "MATH",
  "TEXTAREA",
  "SELECT",
  "LINK",
  "META",
]);

const ALLOWED_ATTRS: Record<string, string[]> = {
  A: ["href"],
  IMG: ["src", "alt", "data-media-id"],
};

function cleanNode(node: Element) {
  for (const child of [...node.children]) {
    if (DROP_WITH_CONTENT.has(child.tagName)) {
      child.remove();
      continue;
    }
    cleanNode(child);
    if (!ALLOWED_TAGS.has(child.tagName)) {
      // 모르는 태그는 껍데기만 벗기고 안의 글자는 남긴다
      child.replaceWith(...child.childNodes);
      continue;
    }
    const allowed = ALLOWED_ATTRS[child.tagName] ?? [];
    for (const attr of [...child.attributes]) {
      if (!allowed.includes(attr.name)) child.removeAttribute(attr.name);
    }
    if (child.tagName === "A") {
      const href = child.getAttribute("href") ?? "";
      if (!/^(https:\/\/|mailto:)/i.test(href)) child.removeAttribute("href");
      child.setAttribute("target", "_blank");
      child.setAttribute("rel", "noopener noreferrer nofollow");
    }
    if (child.tagName === "IMG") {
      const src = child.getAttribute("src") ?? "";
      if (!/^(https:\/\/|blob:)/i.test(src)) child.removeAttribute("src");
      const mediaId = child.getAttribute("data-media-id") ?? "";
      if (mediaId && !/^[\w-]{1,80}$/.test(mediaId)) child.removeAttribute("data-media-id");
      if (!child.getAttribute("src") && !child.getAttribute("data-media-id")) child.remove();
    }
  }
}

/** DOMParser 는 스크립트를 실행하지 않는다. 정리한 결과만 innerHTML 로 넣는다 */
export function cleanProductHtmlInBrowser(html: string) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  cleanNode(doc.body);
  return doc.body.innerHTML;
}
