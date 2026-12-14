import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/fractal",
        destination: "/fractal/index.html",
      },
      {
        source: "/fractal/",
        destination: "/fractal/index.html",
      },
    ];
  },
};

export default nextConfig;
