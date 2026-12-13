import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Each language has its own root layout, so the 404 needs one of its own.
    globalNotFound: true,
  },
  // The share picture reads its backgrounds and its font from assets/ at request time.
  outputFileTracingIncludes: {
    "/v/**": ["./assets/og/*.png", "./assets/fonts/*.ttf"],
  },
};

export default nextConfig;
