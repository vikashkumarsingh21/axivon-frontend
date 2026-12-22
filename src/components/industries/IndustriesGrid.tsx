"use client";

import { m, useReducedMotion } from "framer-motion";
import {
  School,
  GraduationCap,
  Landmark,
  Hospital,
  HeartPulse,
  Hotel,
  UtensilsCrossed,
  BookOpenCheck,
  Store,
  ShoppingBag,
  Building2,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { IndustryItem } from "@/lib/content/content-db";

const ICON_MAP: Record<string, LucideIcon> = {
  School,
  GraduationCap,
  Landmark,
  Hospital,
  HeartPulse,
  Hotel,
  UtensilsCrossed,
  BookOpenCheck,
  Store,
  ShoppingBag,
  Building2,
  Lightbulb,
};

interface IndustriesGridProps {
  industries?: IndustryItem[];
}

const INDUSTRIES = [
  {
    icon: School,
    title: "K-12 Education",
    desc: "Digital learning platforms, parent portals, and school management systems.",
    tags: ["LMS", "Portals", "ERP"],
    slug: "education"
  },
  {
    icon: Landmark,
    title: "Higher Education",
    desc: "Enterprise university infrastructure, course management, and campus automation.",
    tags: ["Campus Tech", "Scale", "Security"],
    slug: "education"
  },
  {
    icon: Hospital,
    title: "Healthcare",
    desc: "Secure patient portals, telemedicine tools, and clinic management systems.",
    tags: ["Telemed", "Security", "EMR"],
    slug: "healthcare"
  },
  {
    icon: Store,
    title: "Retail & E-Commerce",
    desc: "High-conversion online stores, inventory systems, and omnichannel platforms.",
    tags: ["Shopify", "Custom E-Com", "Inventory"],
    slug: "retail"
  },
  {
    icon: Building2,
    title: "Real Estate",
    desc: "Property listing platforms, virtual tours, and broker CRM systems.",
    tags: ["Listings", "CRM", "Portals"],
    slug: "real-estate"
  },
  {
    icon: Hotel,
    title: "Hospitality",
    desc: "Direct booking engines, digital menus, and hotel management systems.",
    tags: ["Booking", "Operations", "Menus"],
    slug: "hospitality"
  },
  {
    icon: Lightbulb,
    title: "SaaS & Startups",
    desc: "Scalable MVP development, cloud infrastructure, and AI integrations.",
    tags: ["MVP", "Cloud Native", "AI Integration"],
    slug: "startups"
  },
  {
    icon: BookOpenCheck,
    title: "Coaching & Training",
    desc: "Batch management, test engines, and student analytics for coaching centers.",
    tags: ["Analytics", "Tests", "Video"],
    slug: "education"
  }
];

export default function IndustriesGrid({ industries }: IndustriesGridProps = {}) {
  const shouldReduceMotion = useReducedMotion();

  const displayIndustries =
    industries && industries.length > 0
      ? industries.map((ind) => ({
          icon: ICON_MAP[ind.icon] || Building2,
          title: ind.title,
          desc: ind.description,
          tags: ind.tags && ind.tags.length > 0 ? ind.tags : ["Engineering", "Cloud", "Solutions"],
          slug: ind.slug,
        }))
      : INDUSTRIES;

  return (
    <section id="industries" className="py-24 bg-[#0a0a0c] relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayIndustries.map((ind, i) => {
            const delay = Math.min(i * 0.04, 0.2);
            return (
              <m.div
                key={ind.title}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.26, delay: shouldReduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
                className="reveal-on-scroll group relative bg-[#FFFFFF] border border-[#DFDDD6] rounded-2xl p-8 hover:border-[#2F4F46] transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-[#EFECE6] flex items-center justify-center mb-6 group-hover:bg-[#E7ECE9] transition-colors">
                  <ind.icon className="w-6 h-6 text-[#525754] group-hover:text-[#2F4F46] transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-[#161817] mb-3">{ind.title}</h3>
                <p className="text-[#525754] mb-6 text-sm leading-relaxed">{ind.desc}</p>
                
                <div className="flex flex-wrap gap-2 mb-8">
                  {ind.tags.map(tag => (
                    <span key={tag} className="px-2.5 py-1 rounded-md bg-[#EFECE6] border border-[#DFDDD6] text-[11px] font-medium text-[#525754]">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-6 border-t border-[#DFDDD6] mt-auto">
                  <Link
                    href={`/contact?industry=${encodeURIComponent(ind.title)}#contact-form`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#161817] group-hover:text-[#2F4F46] transition-colors"
                  >
                    Discuss your project <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
