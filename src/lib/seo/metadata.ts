import type { Metadata } from "next";
import { SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE } from "./config";
import { buildCanonicalUrl, stripTrackingParams } from "./canonical";

export { buildCanonicalUrl, stripTrackingParams };

interface PageMetadataProps {
  title: string;
  description?: string;
  path: string;
  keywords?: string[];
  noindex?: boolean;
  follow?: boolean;
  absoluteTitle?: boolean;
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}

function stripTrailingBrand(rawTitle: string): string {
  return rawTitle
    .trim()
    .replace(/\s*[|\u2014\-·]\s*(?:Axivon Technologies|AxivonTech|Axivon)\s*$/i, "")
    .trim();
}

function resolveAbsoluteAssetUrl(assetPathOrUrl?: string | null): string {
  const candidate = assetPathOrUrl?.trim();
  if (!candidate) return DEFAULT_OG_IMAGE;
  try {
    return new URL(candidate, SITE_URL).toString();
  } catch {
    return DEFAULT_OG_IMAGE;
  }
}

export function createPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  keywords = [],
  noindex = false,
  follow,
  absoluteTitle = false,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
}: PageMetadataProps): Metadata {
  const url = buildCanonicalUrl(path);
  const normalizedPath = new URL(url).pathname;
  const isHome = normalizedPath === "/";
  const cleanBaseTitle = stripTrailingBrand(title) || title.trim();
  const fullSocialTitle = isHome
    ? title.trim()
    : cleanBaseTitle.toLowerCase().includes("axivon")
    ? cleanBaseTitle
    : `${cleanBaseTitle} | ${SITE_NAME}`;

  const ogImageUrl = resolveAbsoluteAssetUrl(image);
  const resolvedFollow = follow ?? !noindex;

  const robots: Metadata["robots"] = noindex
    ? {
        index: false,
        follow: resolvedFollow,
        googleBot: {
          index: false,
          follow: resolvedFollow,
        },
      }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      };

  return {
    title:
      isHome || absoluteTitle
        ? { absolute: fullSocialTitle }
        : cleanBaseTitle,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: {
      canonical: url,
    },
    robots,
    openGraph: {
      title: fullSocialTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
      ...(type === "article" && authors && authors.length > 0 ? { authors } : {}),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt || fullSocialTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullSocialTitle,
      description,
      images: [ogImageUrl],
    },
  };
}

export function createServiceMetadata({
  slug,
  metaTitle,
  metaDescription,
  keywords,
  imageAlt,
}: {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  imageAlt?: string;
}): Metadata {
  return createPageMetadata({
    title: metaTitle,
    description: metaDescription,
    path: `/services/${slug}`,
    keywords,
    image: `/assets/images/services/${slug}.jpg`,
    imageAlt,
  });
}

export function createNoIndexMetadata({
  title,
  description,
  follow = false,
}: {
  title: string;
  description?: string;
  follow?: boolean;
}): Metadata {
  return {
    title,
    ...(description ? { description } : {}),
    robots: {
      index: false,
      follow,
      nocache: true,
      googleBot: {
        index: false,
        follow,
      },
    },
  };
}
