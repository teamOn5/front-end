"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

import { isAuthMedia } from "@/lib/media/authMedia";

/** 사진이 없거나 못 불러올 때 대신 보여 주는 로고 */
const FALLBACK = "/images/favicon01.png";

export type AppImageProps = Omit<ImageProps, "src"> & { src?: ImageProps["src"] | null };

/**
 * next/image 와 같다. 다른 점:
 * - src 가 없거나 불러오기에 실패하면 LIVE PICK 로고를 잘리지 않게 보여 준다
 * - 백엔드 미디어 주소(/api/v1/media/{id})는 로그인 토큰이 필요해서 최적화를 끄고 브라우저가 직접 받는다
 *   (토큰은 src/proxy.ts 가 붙인다)
 */
export default function AppImage({
  src,
  alt,
  unoptimized,
  onError,
  style,
  ...props
}: AppImageProps) {
  const [failed, setFailed] = useState<AppImageProps["src"]>(null);
  // `.example` 은 DB 더미데이터에만 있는 예약 주소라 절대 열리지 않는다
  const missing =
    !src || failed === src || (typeof src === "string" && /^https?:\/\/[^/]+\.example\//.test(src));

  return (
    <Image
      {...props}
      src={missing ? FALLBACK : src}
      alt={alt}
      // SVG(쇼핑몰 로고 등)는 next/image 가 최적화를 거절하므로 그대로 받는다
      unoptimized={
        !missing &&
        (unoptimized || isAuthMedia(src) || (typeof src === "string" && /\.svg(\?|$)/i.test(src)))
      }
      style={missing ? { ...style, objectFit: "contain" } : style}
      onError={(event) => {
        if (!missing) setFailed(src);
        onError?.(event);
      }}
    />
  );
}
