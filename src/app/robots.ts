import type { MetadataRoute } from "next";
import { getSeoSettings } from "@/lib/content/content-db";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeoSettings();
  const baseUrl = seo.canonicalBase || "https://axivontech.in";

  if (!seo.allowIndexing) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
      sitemap: `${baseUrl}/sitemap.xml`,
      host: baseUrl,
    };
  }

  const privatePaths = [
    "/api/",
    "/app/",
    "/admin/",
    "/auth/",
    "/dashboard",
    "/employee/",
    "/executive/",
    "/broker/",
    "/client/",
    "/manager/",
    "/crm/",
    "/partner-portal/",
    "/business-partner/dashboard",
    "/project-library/",
    "/login",
    "/logout",
    "/forgot-password",
    "/reset-password",
    "/verify-email-change",
    "/preferences",
    "/reminders",
    "/lead/",
    "/project/start/",
    "/contracts/",
    "/pay/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/services",
          "/services/",
          "/portfolio",
          "/portfolio/",
          "/about",
          "/pricing",
          "/contact",
          "/blog",
          "/blog/",
          "/resources",
          "/resources/",
          "/llms.txt",
          "/llms-full.txt",
        ],
        disallow: privatePaths,
      },
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "OAI-SearchBot",
          "ClaudeBot",
          "PerplexityBot",
          "Google-Extended",
        ],
        allow: ["/", "/llms.txt", "/llms-full.txt", "/services/", "/blog/", "/portfolio/"],
        disallow: privatePaths,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}