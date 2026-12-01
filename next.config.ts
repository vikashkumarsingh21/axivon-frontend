import type { NextConfig } from "next";
import path from "path";
import fs from "fs";

const backendUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.axivontech.in";

const projectDir = __dirname;
const hasLocalNodeModules = fs.existsSync(path.resolve(projectDir, "node_modules"));
const turbopackRoot = hasLocalNodeModules ? projectDir : path.resolve(projectDir, "..");

const nextConfig: NextConfig = {
  turbopack: {
    root: turbopackRoot,
  },
  reactStrictMode: true,
  compress: true,
  productionBrowserSourceMaps: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "recharts",
      "react-icons",
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
      {
        source: "/api/admin/:path*",
        destination: `${backendUrl}/api/v1/admin/:path*`,
      },
      {
        source: "/api/crm/:path*",
        destination: `${backendUrl}/api/v1/crm/:path*`,
      },
      {
        source: "/api/employee/:path*",
        destination: `${backendUrl}/api/v1/employee/:path*`,
      },
      {
        source: "/api/client/:path*",
        destination: `${backendUrl}/api/v1/client/:path*`,
      },
      {
        source: "/api/broker/:path*",
        destination: `${backendUrl}/api/v1/broker/:path*`,
      },
      {
        source: "/api/team-chat/:path*",
        destination: `${backendUrl}/api/v1/team-chat/:path*`,
      },
      {
        source: "/api/chat/:path*",
        destination: `${backendUrl}/api/v1/ai/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Content-Security-Policy",
            value: `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://challenges.cloudflare.com https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' ${backendUrl} http://localhost:5000 https://www.google.com/recaptcha/ https:; frame-src 'self' https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ https://challenges.cloudflare.com; frame-ancestors 'none';`,
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
