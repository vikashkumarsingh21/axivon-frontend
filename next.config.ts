import type { NextConfig } from "next";
import path from "path";
import fs from "fs";

const rawBackendUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:8787"
    : "https://api.axivontech.in");
const backendUrl = rawBackendUrl.replace(/\/api\/v1\/?$/i, "").replace(/\/+$/, "");

const mediaUrl = (
  process.env.NEXT_PUBLIC_MEDIA_URL ||
  "https://media.axivontech.in"
).replace(/\/+$/, "");

const mediaHostname = (() => {
  try {
    return new URL(mediaUrl).hostname;
  } catch {
    return "media.axivontech.in";
  }
})();

const projectDir = __dirname;
const hasLocalNodeModules = fs.existsSync(path.resolve(projectDir, "node_modules"));
const turbopackRoot = hasLocalNodeModules ? projectDir : path.resolve(projectDir, "..");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: turbopackRoot,
  },
  reactStrictMode: true,
  compress: true,
  productionBrowserSourceMaps: false,
  images: {
    // The Worker has no Images binding. Serve originals without routing through /_next/image.
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.axivontech.in",
        pathname: "/**",
      },
      ...(mediaHostname !== "media.axivontech.in"
        ? [
            {
              protocol: "https" as const,
              hostname: mediaHostname,
              pathname: "/**",
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: "api.axivontech.in",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "axivontech.in",
        pathname: "/**",
      },
      ...(process.env.NODE_ENV !== "production"
        ? [
            {
              protocol: "http" as const,
              hostname: "127.0.0.1",
              port: "8787",
              pathname: "/**",
            },
            {
              protocol: "http" as const,
              hostname: "localhost",
              port: "8787",
              pathname: "/**",
            },
            {
              protocol: "http" as const,
              hostname: "localhost",
              port: "5000",
              pathname: "/**",
            },
            {
              protocol: "http" as const,
              hostname: "127.0.0.1",
              port: "5000",
              pathname: "/**",
            },
          ]
        : []),
    ],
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
        source: "/api/contracts/:path*",
        destination: `${backendUrl}/api/v1/contract-review/:path*`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
      {
        source: "/api/pay/:path*",
        destination: `${backendUrl}/api/v1/public/pay/:path*`,
      },
      {
        source: "/api/invoices/:path*",
        destination: `${backendUrl}/api/v1/public/invoices/:path*`,
      },
      {
        source: "/api/careers/:path*",
        destination: `${backendUrl}/api/v1/public/careers/:path*`,
      },
      {
        source: "/api/partner-portal/:path*",
        destination: `${backendUrl}/api/v1/public/partner-portal/:path*`,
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
            value: `default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: ${mediaUrl} https://media.axivontech.in https:; media-src 'self' data: blob: ${mediaUrl} https://media.axivontech.in https:; font-src 'self' data: https:; connect-src 'self' ${backendUrl} https://api.axivontech.in ${mediaUrl} https://media.axivontech.in${process.env.NODE_ENV === "development" ? " http://localhost:5000 http://127.0.0.1:8787" : ""} https:; frame-src 'self' ${mediaUrl} https://media.axivontech.in https://api.razorpay.com https://checkout.razorpay.com; frame-ancestors 'none';`,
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
      {
        source: "/sw.js",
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

export default function configForPhase(phase: string): NextConfig {
  if (phase === "phase-production-build") process.env.STRICT_CONTENT_BUILD = "true";
  return nextConfig;
}
