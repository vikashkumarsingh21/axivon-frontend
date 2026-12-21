import type { MetadataRoute } from "next";
import { getSeoSettings } from "@/lib/content/content-db";
import { CANONICAL_ORIGIN, buildCanonicalUrl } from "@/lib/seo/canonical";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeoSettings();
  const baseUrl = CANONICAL_ORIGIN;

  if (!seo.allowIndexing) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
      sitemap: buildCanonicalUrl("/sitemap.xml"),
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
    "/intern/",
    "/intern-portal/",
    "/team/",
    "/executive/",
    "/broker/",
    "/client/",
    "/manager/",
    "/crm/",
    "/partner-portal/",
    "/business-partner/dashboard",
    "/business-partner/activate",
    "/business-partner/apply",
    "/portfolio/intern/",
    "/project-library/",
    "/preview-palettes",
    "/account-inactive",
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

  const publicAllowPaths = [
    "/",
    "/services",
    "/services/",
    "/portfolio",
    "/portfolio/",
    "/about",
    "/industries",
    "/pricing",
    "/contact",
    "/blog",
    "/blog/",
    "/resources",
    "/resources/",
    "/reviews",
    "/download",
    "/new-year-2027",
    "/llms.txt",
    "/llms-full.txt",
  ];

  // OpenAI search discovery (OAI-SearchBot) is separate from training crawl (GPTBot).
  // Keep GPTBot decision explicitly configurable; disabled until Axivon sets ALLOW_GPTBOT=true.
  const allowGptBotTraining = process.env.ALLOW_GPTBOT === "true";

  return {
    rules: [
      {
        userAgent: "*",
        allow: publicAllowPaths,
        disallow: privatePaths,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: publicAllowPaths,
        disallow: privatePaths,
      },
      {
        userAgent: ["PerplexityBot", "ClaudeBot", "ChatGPT-User"],
        allow: publicAllowPaths,
        disallow: privatePaths,
      },
      ...(allowGptBotTraining
        ? [
            {
              userAgent: "GPTBot",
              allow: publicAllowPaths,
              disallow: privatePaths,
            },
          ]
        : [
            // GPTBot training crawl remains intentionally omitted/unapproved unless ALLOW_GPTBOT=true
            // Uncomment or set ALLOW_GPTBOT=true to allow, or explicit disallow below:
            // { userAgent: "GPTBot", disallow: "/" },
          ]),
    ],
    sitemap: buildCanonicalUrl("/sitemap.xml"),
    host: baseUrl,
  };
}
