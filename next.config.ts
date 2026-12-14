import type { NextConfig } from "next";

import { gatewayOrigin, hlsOrigin } from "./src/config/apiuri";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // 개발 서버를 localhost 말고 내부망 IP(예: http://192.168.10.109:3000, 휴대폰 확인용)로 열 때
  // 화면 스크립트가 막히지 않게 허용한다. 막히면 로그인 버튼이 동작하지 않는다. (개발 모드에서만 쓰인다)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  partialPrefetching: true,
  images: {
    // 백엔드 응답의 이미지 URL(S3)을 next/image 로 보여 주기 위해 허용
    remotePatterns: [
      {
        protocol: "https",
        hostname: "app-media-storage-spharos.s3.ap-northeast-2.amazonaws.com",
        pathname: "/**",
      },
      // (임시) 팀 DB 더미데이터의 이미지 주소. 실제로 없는 주소라 사진은 안 나오지만,
      // 허용하지 않으면 화면 전체가 오류가 난다. DB 에 진짜 이미지 주소가 들어가면 지운다.
      {
        protocol: "https",
        hostname: "img.livepick.example",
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
      // 라이브 영상(HLS): https 화면에서 http 영상 서버를 직접 부르면 차단돼서 여기서 넘긴다
      { source: "/hls/:file", destination: `${hlsOrigin()}/hls/:file` },
      {
        source: "/api/:path((?!auth).*)",
        destination: `${gatewayOrigin()}/api/:path`,
      },
    ];
  },
};

export default nextConfig;
