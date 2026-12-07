import type { MediaRule } from "@/lib/media/mediaTypes";

/** 디자인에 적힌 파일 규칙 */
export const SHOP_MEDIA_RULES = {
  logo: { accept: ["image/png", "image/jpeg", "image/svg+xml"], maxMb: 5 },
  banner: { accept: ["image/png", "image/jpeg"], maxMb: 10 },
  document: { accept: ["application/pdf", "image/png", "image/jpeg"], maxMb: 10 },
} satisfies Record<string, MediaRule>;
