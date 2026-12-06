import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  devIndicators: false,
  agentRules: false,
  async redirects() {
    return [{ source: "/assessments/admin/:path*", destination: "/admin/:path*", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.md": { type: "text" },
    },
  },
};
export default nextConfig;
