/**
 * 상품 상세 설명 HTML 모양 (편집기·미리보기·사용자 상세 페이지 공통).
 * HTML 안에는 class 를 못 쓰게 걸러내므로, 감싸는 상자에서 태그별로 꾸민다.
 */
export const productHtmlClass = [
  "text-sm leading-7 text-neutral-700 break-words sm:text-[15px]",
  "[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-neutral sm:[&_h2]:text-2xl [&_h2:first-child]:mt-0",
  "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-neutral sm:[&_h3]:text-lg",
  "[&_p]:my-3 [&_strong]:font-semibold [&_strong]:text-neutral [&_b]:font-semibold",
  "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1",
  "[&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-secondary [&_blockquote]:bg-tertiary/40 [&_blockquote]:px-4 [&_blockquote]:py-2",
  "[&_hr]:my-6 [&_hr]:border-line-soft",
  "[&_a]:font-medium [&_a]:text-secondary [&_a]:underline",
  "[&_img]:my-4 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-2xl [&_img]:object-cover",
  "[&_figure]:relative [&_figure]:my-4 [&_figure]:overflow-hidden [&_figure]:rounded-2xl [&_figure_img]:my-0 [&_figure_img]:rounded-none",
  "[&_figcaption]:absolute [&_figcaption]:inset-x-0 [&_figcaption]:bottom-0 [&_figcaption]:bg-gradient-to-t [&_figcaption]:from-black/80 [&_figcaption]:to-transparent [&_figcaption]:px-5 [&_figcaption]:pt-16 [&_figcaption]:pb-5 [&_figcaption]:text-sm [&_figcaption]:font-semibold [&_figcaption]:text-white sm:[&_figcaption]:px-7 sm:[&_figcaption]:text-lg",
  "[&_figcaption_strong]:mb-1 [&_figcaption_strong]:block [&_figcaption_strong]:text-[11px] [&_figcaption_strong]:font-bold [&_figcaption_strong]:tracking-[0.16em] [&_figcaption_strong]:text-tertiary",
  "[&_[data-media-placeholder]]:my-4 [&_[data-media-placeholder]]:flex [&_[data-media-placeholder]]:aspect-[16/9] [&_[data-media-placeholder]]:items-center [&_[data-media-placeholder]]:justify-center [&_[data-media-placeholder]]:rounded-2xl [&_[data-media-placeholder]]:border [&_[data-media-placeholder]]:border-dashed [&_[data-media-placeholder]]:border-line [&_[data-media-placeholder]]:bg-white [&_[data-media-placeholder]]:text-xs [&_[data-media-placeholder]]:text-neutral-400",
].join(" ");
