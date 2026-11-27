"use client";

import dynamic from "next/dynamic";
import { ProcessStaticFallback } from "./ProcessScrubbedTimeline";

const ProcessScrubbedTimeline = dynamic(
  () => import("./ProcessScrubbedTimeline"),
  {
    ssr: false,
    loading: () => <ProcessStaticFallback />,
  }
);

export default function Process() {
  return (
    <section id="process" className="bg-[#0f0f0f] py-14 sm:py-20 lg:py-28 relative border-t border-[#1f1f1f]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <ProcessScrubbedTimeline />
      </div>
    </section>
  );
}
