import type { NextConfig } from "next";

// Браузер ходит на /api/... нашего Next-сервера, а он проксирует запрос на Java-бэк.
// Docker Compose publishes finance-service at localhost:8080.
const API_URL = process.env.API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};
export default nextConfig;
