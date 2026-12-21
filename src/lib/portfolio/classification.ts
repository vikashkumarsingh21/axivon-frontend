import type { PortfolioProject } from "@/data/portfolio/types";

export type PortfolioOriginKey = "all" | "client" | "internal" | "academic" | "hackathon" | "demo";

export interface PortfolioOriginFilterOption {
  key: PortfolioOriginKey;
  label: string;
}

export const PORTFOLIO_ORIGIN_FILTERS: readonly PortfolioOriginFilterOption[] = [
  { key: "all", label: "All Work" },
  { key: "client", label: "Client Projects" },
  { key: "internal", label: "Internal Platforms" },
  { key: "academic", label: "Academic / IoT Prototypes" },
];

export const CLASSIFICATION_BADGE_MAP: Record<Exclude<PortfolioOriginKey, "all">, string> = {
  client: "Client Project",
  internal: "Internal Platform",
  academic: "Academic / IoT Prototype",
  hackathon: "Hackathon Prototype",
  demo: "Interactive Concept Demo",
};

/**
 * Normalizes a portfolio classification string into one of the canonical SRS origin keys
 * (`client`, `internal`, `academic`, `hackathon`, `demo`).
 */
export function normalizePortfolioOriginKey(raw?: string | null): Exclude<PortfolioOriginKey, "all"> {
  const val = (raw || "").trim().toLowerCase();
  if (val.includes("client")) return "client";
  if (val.includes("internal")) return "internal";
  if (val.includes("hackathon")) return "hackathon";
  if (val.includes("demo")) return "demo";
  if (val.includes("academic") || val.includes("iot") || val.includes("prototype")) {
    return "academic";
  }
  return "client";
}

export function getClassificationLabel(raw?: string | null): string {
  const key = normalizePortfolioOriginKey(raw);
  return CLASSIFICATION_BADGE_MAP[key];
}

/**
 * Checks whether query parameters on `/portfolio` represent non-indexable filter state.
 * Canonical stays `/portfolio`, while filtered query URLs emit `noindex, follow`.
 */
export function isFilteredPortfolioQuery(searchParams: URLSearchParams | Record<string, string | string[] | undefined>): boolean {
  if (searchParams instanceof URLSearchParams) {
    return (
      searchParams.has("category") ||
      searchParams.has("type") ||
      searchParams.has("tag") ||
      searchParams.has("sort")
    );
  }
  return Boolean(searchParams.category || searchParams.type || searchParams.tag || searchParams.sort);
}

/**
 * Filters portfolio projects cleanly by category and normalized origin type.
 */
export function filterPortfolioProjects(
  projects: readonly PortfolioProject[],
  category: string,
  originType: PortfolioOriginKey
): PortfolioProject[] {
  return projects.filter((project) => {
    const matchesCategory = category === "All" || project.category === category;
    if (!matchesCategory) return false;
    if (originType === "all") return true;
    return normalizePortfolioOriginKey(project.classification) === originType;
  });
}

/**
 * Normalizes filter values read from query strings cleanly.
 */
export function parsePortfolioFilterState(search: string, allowedCategories: readonly string[]): {
  category: string;
  originType: PortfolioOriginKey;
} {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const rawCategory = params.get("category")?.trim() || "All";
  const category = allowedCategories.includes(rawCategory) ? rawCategory : "All";

  const rawType = (params.get("type")?.trim().toLowerCase() || "all") as PortfolioOriginKey;
  const allowedTypes: PortfolioOriginKey[] = ["all", "client", "internal", "academic", "hackathon", "demo"];
  const originType = allowedTypes.includes(rawType) ? rawType : "all";

  return { category, originType };
}
