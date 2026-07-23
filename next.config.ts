import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Do NOT set output: "export" — this project uses server-side features
  // (NextAuth, API routes, getServerSession) which require a Node.js server.
  output: "standalone",
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        // Local MinIO Testing
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
      {
        // Cloudflare R2 / AWS S3
        protocol: "https",
        hostname: "**",
      },
      {
        // Placeholder images (development only)
        protocol: "https",
        hostname: "picsum.photos",
      },
    ],
  },
};

export default nextConfig;
