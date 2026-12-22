import ProcessScrubbedTimeline from "./ProcessScrubbedTimeline";

export default function Process() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="border-t border-[var(--home-line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <ProcessScrubbedTimeline />
      </div>
    </section>
  );
}
