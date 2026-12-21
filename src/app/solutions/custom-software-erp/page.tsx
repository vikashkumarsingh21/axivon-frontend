import type { Metadata } from "next";
import { FOCUSED_FUNNELS } from "@/config/campaigns";
import { createPageMetadata } from "@/lib/seo/metadata";
import { FocusedFunnelPage } from "@/components/solutions/FocusedFunnelPage";

const funnel = FOCUSED_FUNNELS["custom-software-erp"];

export const metadata: Metadata = createPageMetadata({
  title: funnel.metaTitle,
  description: funnel.metaDescription,
  path: `/solutions/${funnel.slug}`,
});

export default function CustomSoftwareErpFunnelPage() {
  return <FocusedFunnelPage funnel={funnel} />;
}
