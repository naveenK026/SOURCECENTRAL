import Link from "next/link";
import type { ReactNode } from "react";

import {
  saveProductPediaBriefAction,
  saveProductPediaShortlistAction
} from "@/app/productpedia/actions";
import {
  getProductPediaReport,
  getRecentProductPediaSearches
} from "@/lib/data/repository";
import type { ProductPediaFreshnessState, ProductPediaRecentSearch } from "@/lib/data/types";
import { getPreviewSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type ProductPediaPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

const featuredQueries = ["2836.30", "Sodium Bicarbonate", "7307.91", "Stainless Steel Flanges"];

export default async function ProductPediaPage({ searchParams }: ProductPediaPageProps) {
  const query = typeof searchParams?.q === "string" ? searchParams.q : "";
  const savedState = typeof searchParams?.saved === "string" ? searchParams.saved : "";
  const session = getPreviewSession();
  const [report, recentSearches] = await Promise.all([
    query ? getProductPediaReport(query, session) : Promise.resolve(null),
    getRecentProductPediaSearches(6)
  ]);

  const visibleRecentSearches = report
    ? recentSearches.filter((item) => item.normalizedQuery !== report.normalizedQuery).slice(0, 4)
    : recentSearches.slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      {savedState === "brief" ? (
        <div className="mb-6 rounded-3xl border border-mint/25 bg-mint/10 p-4 text-sm leading-6 text-cloud/82">
          ProductPedia brief saved to the buyer workspace.
        </div>
      ) : null}
      {savedState === "shortlist" ? (
        <div className="mb-6 rounded-3xl border border-mint/25 bg-mint/10 p-4 text-sm leading-6 text-cloud/82">
          Supplier match added to the buyer shortlist.
        </div>
      ) : null}
      <div className="mb-10 grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="space-y-5">
          <span className="eyebrow">ProductPedia</span>
          <h1 className="font-display text-5xl uppercase leading-[0.95] text-white">
            Search a product or HS code and turn it into sourcing context.
          </h1>
          <p className="max-w-3xl text-base leading-7 text-cloud/72">
            ProductPedia now keeps memory of what buyers search, how often a brief is refreshed,
            and which supplier signals are already available. That is the start of the intelligence
            moat.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Workspace memory" value={recentSearches.length > 0 ? "Learning from real searches" : "Waiting for first search"} />
            <StatCard label="Current mode" value={report?.intelligenceModeLabel || "Seeded brief + live listings"} />
            <StatCard label="Tracking" value={session ? `Signed in as ${session.organizationName}` : "Shared workspace intelligence"} />
          </div>
        </section>

        <section className="panel rounded-[2rem] p-6">
          <form className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="q">Search any product or HS code</label>
              <input
                defaultValue={query}
                id="q"
                name="q"
                placeholder="Sodium Bicarbonate, 2836.30, stainless steel flanges"
                required
              />
            </div>
            <button className="w-full rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
              Generate Intelligence Brief
            </button>
          </form>

          <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-mint/80">What gets stored</p>
            <p className="mt-3 text-sm leading-6 text-cloud/72">
              Query history, report freshness, supplier-match depth, and intelligence run count are
              now persisted so ProductPedia gets sharper instead of starting cold on every visit.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {featuredQueries.map((item) => (
              <Link
                className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.12em] text-cloud/70"
                href={`/productpedia?q=${encodeURIComponent(item)}`}
                key={item}
              >
                {item}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {!report ? (
        <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
          <section className="panel rounded-[2rem] p-8">
            <h2 className="font-display text-3xl uppercase text-white">No query yet</h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-cloud/72">
              Use ProductPedia to bridge from market intelligence into supplier action. Start with
              an HS code if you know it, or use a product name and let the system map the closest
              context.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <StatCard label="What improves over time" value="Search demand, freshness, source coverage" />
              <StatCard label="First unlock" value="Better prioritization for which trade brief to deepen next" />
            </div>
          </section>

          <InfoPanel title="Recent Intelligence Loops">
            {visibleRecentSearches.length === 0 ? (
              <EmptyInfo text="No searches have been stored yet. The first search will start the ProductPedia memory layer." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {visibleRecentSearches.map((item) => (
                  <RecentSearchCard item={item} key={item.href} />
                ))}
              </div>
            )}
          </InfoPanel>
        </div>
      ) : (
        <div className="space-y-10">
          <section className="panel rounded-[2rem] p-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-mint/80">
                  {report.searchType} · HS {report.hsCode} · v{report.reportVersion}
                </p>
                <h2 className="mt-4 font-display text-5xl uppercase leading-[0.95] text-white">
                  {report.productName}
                </h2>
                <p className="mt-5 max-w-4xl text-base leading-8 text-cloud/72">{report.summary}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <MetaPill label={report.intelligenceModeLabel} tone="default" />
                  <MetaPill label={report.searchCountLabel} tone="default" />
                  <MetaPill label={report.supplierMatchCountLabel} tone="default" />
                  <MetaPill label={report.freshnessLabel} tone={report.freshnessState} />
                </div>
                {session?.role === "buyer" ? (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <form action={saveProductPediaBriefAction}>
                      <input name="query" type="hidden" value={report.query} />
                      <input name="normalizedQuery" type="hidden" value={report.normalizedQuery} />
                      <input name="productName" type="hidden" value={report.productName} />
                      <input name="hsCode" type="hidden" value={report.hsCode} />
                      <input name="intelligenceMode" type="hidden" value={report.intelligenceMode} />
                      <input name="confidenceLabel" type="hidden" value={report.confidenceLabel} />
                      <input name="summary" type="hidden" value={report.summary} />
                      <input
                        name="supplierMatchCount"
                        type="hidden"
                        value={String(report.supplierMatches.length)}
                      />
                      <button className="rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
                        {report.isSavedByViewer ? "Update Saved Brief" : "Save Brief"}
                      </button>
                    </form>
                    {report.isSavedByViewer ? (
                      <span className="rounded-full border border-white/10 px-4 py-3 text-xs uppercase tracking-[0.14em] text-cloud/72">
                        Saved {report.savedAtLabel || "recently"}
                      </span>
                    ) : null}
                    <Link
                      className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                      href="/dashboard"
                    >
                      Open Buyer Workspace
                    </Link>
                  </div>
                ) : null}
              </div>

              <div className="w-full max-w-sm rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Confidence</p>
                <p className="mt-2 text-white">{report.confidenceLabel}</p>
                <p className="mt-4 text-sm leading-6 text-cloud/72">{report.sourceMixLabel}</p>
                <div className="mt-5 space-y-2 text-sm text-cloud/72">
                  <p>Generated: {report.generatedAtLabel}</p>
                  <p>Refresh window: {report.freshUntilLabel}</p>
                  <p>Last searched: {report.lastSearchedLabel}</p>
                </div>
                {report.chemicalFormula ? (
                  <p className="mt-4 text-sm text-cloud/72">Formula: {report.chemicalFormula}</p>
                ) : null}
                {report.casNumber ? (
                  <p className="mt-2 text-sm text-cloud/72">CAS: {report.casNumber}</p>
                ) : null}
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Market size" value={report.marketSizeLabel} />
              <StatCard label="Growth" value={report.growthLabel} />
              <StatCard label="Top exporter" value={report.topExporterCountry} />
              <StatCard label="India rank" value={report.indiaExportRank} />
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <InfoPanel title="Intelligence Provenance">
              {report.sourceNotes.map((item) => (
                <div className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5" key={item.label}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-white">
                      {item.label}
                    </p>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-cloud/70">
                      {item.freshnessLabel}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-cloud/72">{item.detail}</p>
                </div>
              ))}
            </InfoPanel>

            <InfoPanel title="Related Queries">
              <div className="flex flex-wrap gap-2">
                {report.relatedQueries.map((item) => (
                  <Link
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.12em] text-cloud/72"
                    href={`/productpedia?q=${encodeURIComponent(item)}`}
                    key={item}
                  >
                    {item}
                  </Link>
                ))}
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {visibleRecentSearches.length === 0 ? (
                  <EmptyInfo text="Recent search memory will appear here as ProductPedia gets used." />
                ) : (
                  visibleRecentSearches.map((item) => (
                    <RecentSearchCard item={item} key={item.href} />
                  ))
                )}
              </div>
            </InfoPanel>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <InfoPanel title="Top Exporters">
              {report.topExporters.length === 0 ? (
                <EmptyInfo text="Exporter table will deepen as more trade sources are added." />
              ) : (
                report.topExporters.map((row) => (
                  <RowItem
                    key={row.country}
                    left={row.country}
                    right={`${row.value} · ${row.share}`}
                  />
                ))
              )}
            </InfoPanel>

            <InfoPanel title="Top Importers">
              {report.topImporters.length === 0 ? (
                <EmptyInfo text="Importer table will deepen as more trade sources are added." />
              ) : (
                report.topImporters.map((row) => (
                  <RowItem
                    key={row.country}
                    left={row.country}
                    right={`${row.value} · ${row.share}`}
                  />
                ))
              )}
            </InfoPanel>
          </section>

          <section className="grid gap-6 lg:grid-cols-3">
            <BulletPanel title="India Highlights" items={report.indiaHighlights} />
            <BulletPanel title="Tariff Context" items={report.tariffHighlights} />
            <BulletPanel title="Regulatory Flags" items={report.regulatoryFlags} />
          </section>

          <section className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
            <InfoPanel title="Use Cases">
              <div className="flex flex-wrap gap-2">
                {report.useCases.map((item) => (
                  <span
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.12em] text-cloud/70"
                    key={item}
                  >
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-6 space-y-3">
                {report.pricingHighlights.map((item) => (
                  <p className="text-sm leading-6 text-cloud/72" key={item}>
                    {item}
                  </p>
                ))}
              </div>
            </InfoPanel>

            <InfoPanel title="Matched Supplier Intelligence">
              {report.supplierMatches.length === 0 ? (
                <EmptyInfo text="No supplier matches yet. Create or approve more listings to deepen ProductPedia handoff." />
              ) : (
                <div className="grid gap-4">
                  {report.supplierMatches.map((match) => (
                    <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5" key={match.listingId}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.18em] text-mint/80">
                            {match.verificationTier}
                          </p>
                          <h3 className="mt-2 text-xl text-white">{match.title}</h3>
                          <p className="mt-2 text-sm leading-6 text-cloud/72">
                            {match.supplierName} {match.location ? `· ${match.location}` : ""}
                          </p>
                        </div>
                        <Link
                          className="rounded-full bg-mint px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink"
                          href={match.marketplaceHref}
                        >
                          View
                        </Link>
                      </div>
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <StatCard label="Price" value={match.priceLabel} />
                        <StatCard label="Lead time" value={match.leadTimeLabel} />
                      </div>
                      {session?.role === "buyer" ? (
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          {match.isShortlisted ? (
                            <span className="rounded-full border border-white/10 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-cloud/72">
                              Shortlisted
                            </span>
                          ) : (
                            <form action={saveProductPediaShortlistAction}>
                              <input name="query" type="hidden" value={report.query} />
                              <input name="listingId" type="hidden" value={match.listingId} />
                              <input name="title" type="hidden" value={match.title} />
                              <input name="supplierName" type="hidden" value={match.supplierName} />
                              <input name="hsCode" type="hidden" value={report.hsCode} />
                              <input
                                name="verificationTier"
                                type="hidden"
                                value={match.verificationTier}
                              />
                              <input name="priceLabel" type="hidden" value={match.priceLabel} />
                              <input
                                name="leadTimeLabel"
                                type="hidden"
                                value={match.leadTimeLabel}
                              />
                              <input
                                name="marketplaceHref"
                                type="hidden"
                                value={match.marketplaceHref}
                              />
                              <button className="rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cloud">
                                Save To Shortlist
                              </button>
                            </form>
                          )}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </InfoPanel>
          </section>

          <section className="rounded-[2rem] border border-mint/20 bg-mint/10 p-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <span className="eyebrow">Marketplace Handoff</span>
                <h3 className="mt-4 font-display text-3xl uppercase text-white">
                  Turn intelligence into supplier action.
                </h3>
                <p className="mt-4 max-w-3xl text-base leading-7 text-cloud/74">
                  ProductPedia is only useful if it keeps the buyer moving. The next click should
                  be the marketplace, not another spreadsheet.
                </p>
              </div>
              <Link
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                href={report.marketplaceHref}
              >
                Open Supplier Matches
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/78">
      <p className="text-xs uppercase tracking-[0.18em] text-mint/80">{label}</p>
      <p className="mt-2 text-white">{value}</p>
    </div>
  );
}

function InfoPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel rounded-[1.8rem] p-6">
      <h3 className="font-display text-3xl uppercase text-white">{title}</h3>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function BulletPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="panel rounded-[1.8rem] p-6">
      <h3 className="font-display text-3xl uppercase text-white">{title}</h3>
      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <p className="text-sm leading-6 text-cloud/72" key={item}>
            {item}
          </p>
        ))}
      </div>
    </section>
  );
}

function MetaPill({
  label,
  tone
}: {
  label: string;
  tone: ProductPediaFreshnessState | "default";
}) {
  const toneClass =
    tone === "fresh"
      ? "border-mint/30 bg-mint/10 text-mint"
      : tone === "warming"
        ? "border-amber-300/30 bg-amber-300/10 text-amber-100"
        : tone === "stale"
          ? "border-rose-300/30 bg-rose-300/10 text-rose-100"
          : "border-white/10 bg-white/5 text-cloud/74";

  return (
    <span
      className={`rounded-full border px-3 py-2 text-[11px] uppercase tracking-[0.16em] ${toneClass}`}
    >
      {label}
    </span>
  );
}

function RecentSearchCard({ item }: { item: ProductPediaRecentSearch }) {
  return (
    <Link
      className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5 transition duration-200 hover:border-mint/30 hover:bg-white/[0.08]"
      href={item.href}
    >
      <p className="text-[11px] uppercase tracking-[0.18em] text-mint/80">{item.intelligenceModeLabel}</p>
      <h4 className="mt-3 text-lg text-white">{item.productName}</h4>
      <p className="mt-2 text-xs uppercase tracking-[0.14em] text-cloud/60">
        {item.searchType} {item.hsCode !== "Unresolved" ? `· HS ${item.hsCode}` : ""}
      </p>
      <div className="mt-4 space-y-2 text-sm text-cloud/72">
        <p>{item.searchCountLabel}</p>
        <p>{item.supplierMatchCountLabel}</p>
        <p>{item.freshnessLabel}</p>
        <p>Last run {item.generatedAtLabel}</p>
      </div>
    </Link>
  );
}

function RowItem({ left, right }: { left: string; right: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/76">
      <span>{left}</span>
      <span className="text-white">{right}</span>
    </div>
  );
}

function EmptyInfo({ text }: { text: string }) {
  return <p className="text-sm leading-6 text-cloud/70">{text}</p>;
}
