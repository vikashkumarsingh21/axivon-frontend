export function Login3DShowcase() {
  return (
    <aside aria-labelledby="workspace-intro" className="hidden lg:col-span-7 lg:flex flex-col justify-center border-l border-stone-700 bg-[#292a26] px-12 xl:px-20 py-12 text-[#f6f3eb]">
      <div className="max-w-xl">
        <p className="mb-6 text-sm font-medium tracking-wide text-[#d1cebe]">Axivon workspace</p>
        <h2 id="workspace-intro" className="font-serif text-5xl xl:text-6xl leading-tight tracking-tight">
          Built for teams and clients who ship on time.
        </h2>
        <p className="mt-6 max-w-md text-base leading-relaxed text-[#dedbd0]">
          Track project milestones, review contracts, and manage invoices in one workspace.
        </p>
        <dl className="mt-12 border-t border-[#77796e]">
          {[
            ["Projects", "Track milestones and delivery dates."],
            ["Contracts", "Review agreements and signing requests."],
            ["Invoices", "Find payment references and receipts."],
          ].map(([name, detail]) => (
            <div key={name} className="grid grid-cols-[7rem_1fr] gap-5 border-b border-[#77796e] py-4">
              <dt className="font-semibold">{name}</dt>
              <dd className="text-sm leading-6 text-[#dedbd0]">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
