import type { NextConfig } from "next";

// Браузер ходит на /api/... нашего Next-сервера, а он проксирует запрос на Java-бэк.
// Адрес бэка меняется в .env.local: API_URL=http://localhost:8081
const API_URL = process.env.API_URL ?? "http://localhost:8081"; // профиль local у finance-service слушает 8081

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};
export default nextConfig;
