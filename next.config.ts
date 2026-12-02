import type { NextConfig } from "next";

import { gatewayOrigin } from "./src/config/apiuri";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
