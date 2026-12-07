import type { NextConfig } from "next";

import { gatewayOrigin } from "./src/config/apiuri";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 백엔드 응답의 이미지 URL(S3)을 next/image 로 보여 주기 위해 허용
    remotePatterns: [
      {
        protocol: "https",
        hostname: "app-media-storage-spharos.s3.ap-northeast-2.amazonaws.com",
        pathname: "/**",
      },
      // (임시) 가짜 데이터용 고해상도 사진. 진짜 API 로 바꾸면 지운다.
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-*",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/:path((?!auth).*)",
        destination: `${gatewayOrigin()}/api/:path`,
      },
    ];
  },
};

export default nextConfig;
