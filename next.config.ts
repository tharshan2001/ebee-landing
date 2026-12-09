import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The round Next.js badge shown over the page while developing.
  devIndicators: false,
  // The agent form posts to /api on the same address; locally that is forwarded to the Ebee backend.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${process.env.BACKEND_URL ?? "http://localhost:8085"}/api/:path*` }];
  },
};

export default nextConfig;
