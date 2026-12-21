import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/seo/BreadcrumbSchema";
import { createPageMetadata } from "@/lib/seo/metadata";
import ReviewsPageContent from "@/components/marketing/ReviewsPageContent";

export const metadata: Metadata = createPageMetadata({
  title: "Client Reviews & Feedback",
  description:
    "Read genuine reviews from businesses and individuals who have partnered with Axivon Technologies across websites, mobile apps, and custom software.",
  path: "/reviews",
});

export default function ReviewsPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Client Reviews", url: "/reviews" },
        ]}
      />
      <ReviewsPageContent />
    </>
  );
}
