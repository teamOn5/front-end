import type { ImageProps } from "next/image";

import Image from "@/components/shared/media/AppImage";

/** next.config 에 등록된 사진 주소만 최적화한다. 그 밖(백엔드가 준 다른 주소)은 그대로 보여 준다 */
const OPTIMIZABLE = [
  /^https:\/\/images\.unsplash\.com\/photo-/,
  /^https:\/\/app-media-storage-spharos\.s3\.ap-northeast-2\.amazonaws\.com\//,
];

export function MypageImage({
  src,
  alt,
  ...rest
}: Omit<ImageProps, "src"> & { src: string | null | undefined }) {
  const optimizable = OPTIMIZABLE.some((pattern) => pattern.test(src ?? ""));
  return <Image src={src} alt={alt} unoptimized={!optimizable} {...rest} />;
}
