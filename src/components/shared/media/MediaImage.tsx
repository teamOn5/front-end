import Image from "@/components/shared/media/AppImage";

import { cn } from "@/lib/cn";

type MediaImageProps = {
  /** 백엔드 응답의 이미지 URL. 없으면 로고를 보여 준다. */
  src: string | null;
  alt: string;
  /** 화면 너비별 실제 표시 크기. 예: "(min-width: 1024px) 40vw, 100vw" */
  sizes: string;
  /** 화면 맨 위 큰 사진이면 true (먼저 불러오기) */
  priority?: boolean;
  className?: string;
};

/**
 * 공통 미디어 이미지 (세 영역 공용).
 * 부모가 position: relative 와 크기를 정하고, 이미지는 그 안을 꽉 채운다 (object-cover).
 */
export function MediaImage({ src, alt, sizes, priority = false, className }: MediaImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority}
      className={cn("object-cover", className)}
    />
  );
}
