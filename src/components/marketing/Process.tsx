"use client";

import ProcessScrubbedTimeline from "./ProcessScrubbedTimeline";

export default function Process() {
  return (
    <section id="process" className="py-14 sm:py-20 lg:py-28 relative border-t border-studio-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <ProcessScrubbedTimeline />
      </div>
    </section>
  );
}
