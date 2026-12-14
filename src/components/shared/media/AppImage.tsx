"use client";

import Image, { type ImageProps } from "next/image";

import { isAuthMedia } from "@/lib/media/authMedia";

/**
 * next/image 와 같다. 백엔드 미디어 주소(/api/v1/media/{id})만 다르게 다룬다.
 * - 로그인 토큰이 필요해서 최적화를 끄고 브라우저가 직접 받는다 (토큰은 src/proxy.ts 가 붙인다)
 * - 못 받으면(비회원 401 등) 깨진 아이콘 대신 뒤 배경을 보여 준다
 */
export default function AppImage({ alt, unoptimized, onError, ...props }: ImageProps) {
  const auth = isAuthMedia(props.src);
  return (
    <Image
      {...props}
      alt={alt}
      unoptimized={unoptimized || auth}
      onError={(event) => {
        if (auth) event.currentTarget.style.visibility = "hidden";
        onError?.(event);
      }}
    />
  );
}
