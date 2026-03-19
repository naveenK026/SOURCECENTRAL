import {
  importIntelligenceCsvAction,
  refreshIntelligenceAction,
  reviewListingAction,
  reviewSupplierAction
} from "@/app/admin/actions";
import { getAdminReviewSnapshot } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

type AdminPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const snapshot = await getAdminReviewSnapshot();
  const intelligenceState =
    typeof searchParams?.intelligence === "string" ? searchParams.intelligence : "";
  const intelligenceUpdated = intelligenceState === "updated";
  const intelligenceImported = intelligenceState === "imported";
  const intelligenceError = intelligenceState === "error";
  const supplierUpdated = searchParams?.supplier === "updated";
  const listingUpdated = searchParams?.listing === "updated";

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <div className="mb-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-5">
          <span className="eyebrow">Internal Admin</span>
          <h1 className="font-display text-5xl uppercase leading-[0.95] text-white">
            Review supplier trust, intelligence coverage, and listing quality in one place.
          </h1>
          <p className="max-w-3xl text-base leading-7 text-cloud/72">
            This admin surface closes the loop on marketplace quality. It lets us promote trusted
            suppliers, hold weak profiles, moderate listing visibility, and refresh the ProductPedia
            snapshot pack while the full role-based admin system is still being wired.
          </p>
        </section>
        <section className="panel rounded-[2rem] p-6">
          <div className="grid gap-4 md:grid-cols-5">
            <Stat label="Suppliers" value={String(snapshot.suppliers.length)} />
            <Stat label="Listings" value={String(snapshot.listings.length)} />
            <Stat label="Trade Snapshots" value={String(snapshot.intelligence.tradeSnapshotCount)} />
            <Stat label="Tariff Snapshots" value={String(snapshot.intelligence.tariffSnapshotCount)} />
            <Stat label="Refresh Runs" value={String(snapshot.intelligence.runCount)} />
          </div>
          <p className="mt-5 text-sm leading-6 text-cloud/70">
            This page is intentionally internal-facing. The next step is proper admin auth and
            auditable review history.
          </p>
        </section>
      </div>

      {intelligenceUpdated ? (
        <Banner text="Trade intelligence snapshots refreshed." />
      ) : null}
      {intelligenceImported ? (
        <Banner text="CSV intelligence pack imported into the live snapshot store." />
      ) : null}
      {intelligenceError ? (
        <Banner text="We couldn't import that intelligence pack. Double-check the CSV headers and date fields." />
      ) : null}
      {supplierUpdated ? (
        <Banner text="Supplier review state updated." />
      ) : null}
      {listingUpdated ? (
        <Banner text="Listing moderation state updated." />
      ) : null}

      <section className="mb-14 panel rounded-[2rem] p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl">
            <span className="eyebrow">Intelligence Desk</span>
            <h2 className="mt-4 font-display text-3xl uppercase text-white">
              Refresh or import the ProductPedia source pack.
            </h2>
            <p className="mt-4 text-base leading-7 text-cloud/72">
              ProductPedia now reads from persisted trade and tariff snapshots first. This desk
              lets the team refresh the seeded pack, import analyst CSVs, and track the last few
              intelligence runs in one place.
            </p>
          </div>
          <form action={refreshIntelligenceAction}>
            <button className="rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
              Refresh Intelligence Pack
            </button>
          </form>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <InfoCard label="Products Covered" value={String(snapshot.intelligence.productCoverageCount)} />
          <InfoCard label="Latest Trade Refresh" value={snapshot.intelligence.latestTradeRefreshLabel} />
          <InfoCard label="Latest Tariff Refresh" value={snapshot.intelligence.latestTariffRefreshLabel} />
          <InfoCard label="Tracked HS Codes" value={snapshot.intelligence.trackedHsCodes.join(", ") || "None yet"} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[1.8rem] border border-white/10 bg-white/5 p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-mint/80">CSV Import Notes</p>
            <div className="mt-4 space-y-4 text-sm leading-6 text-cloud/72">
              <p>
                Trade CSV required columns: <code>hsCode</code>, <code>productName</code>. Tariff
                CSV required columns: <code>hsCode</code>, <code>destination</code>.
              </p>
              <p>
                Multi-value cells use <code>|</code>. Country tables use{" "}
                <code>Country::Value::Share;Country::Value::Share</code>.
              </p>
              <p>
                Dates can be supplied per row. If omitted, the form defaults below are applied for{" "}
                <code>snapshotMonth</code> and <code>effectiveDate</code>.
              </p>
            </div>
          </div>

          <form action={importIntelligenceCsvAction} className="rounded-[1.8rem] border border-white/10 bg-white/5 p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="sourceLabel">Source label</label>
                <input id="sourceLabel" name="sourceLabel" placeholder="India trade desk import" />
              </div>
              <div className="space-y-2">
                <label htmlFor="defaultSnapshotMonth">Default snapshot month</label>
                <input id="defaultSnapshotMonth" name="defaultSnapshotMonth" placeholder="2026-03" />
              </div>
              <div className="space-y-2">
                <label htmlFor="defaultEffectiveDate">Default tariff date</label>
                <input
                  id="defaultEffectiveDate"
                  name="defaultEffectiveDate"
                  placeholder="2026-03-15"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="notes">Run notes</label>
                <input id="notes" name="notes" placeholder="March analyst refresh with updated GCC duties" />
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="tradeCsv">Trade CSV</label>
                <input accept=".csv,text/csv" id="tradeCsv" name="tradeCsv" type="file" />
              </div>
              <div className="space-y-2">
                <label htmlFor="tariffCsv">Tariff CSV</label>
                <input accept=".csv,text/csv" id="tariffCsv" name="tariffCsv" type="file" />
              </div>
            </div>

            <button className="mt-6 rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
              Import Intelligence CSVs
            </button>
          </form>
        </div>
      </section>

      <section className="mb-14 panel rounded-[2rem] p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="eyebrow">Run History</span>
            <h2 className="mt-4 font-display text-3xl uppercase text-white">
              Snapshot refresh and import history.
            </h2>
          </div>
          <p className="text-sm uppercase tracking-[0.18em] text-cloud/60">
            {snapshot.intelligence.history.length} recent runs
          </p>
        </div>

        {snapshot.intelligence.history.length === 0 ? (
          <p className="mt-6 text-sm leading-6 text-cloud/70">
            No intelligence runs have been stored yet.
          </p>
        ) : (
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {snapshot.intelligence.history.map((entry) => (
              <article className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5" key={entry.id}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-mint/80">
                      {entry.triggerTypeLabel}
                    </p>
                    <h3 className="mt-3 text-xl text-white">{entry.sourceLabel}</h3>
                  </div>
                  <span className="rounded-full border border-white/15 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-cloud/70">
                    {entry.createdAtLabel}
                  </span>
                </div>
                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  <InfoCard label="Trade Rows" value={String(entry.tradeSnapshotCount)} />
                  <InfoCard label="Tariff Rows" value={String(entry.tariffSnapshotCount)} />
                  <InfoCard label="HS Codes" value={String(entry.uniqueHsCodeCount)} />
                </div>
                <div className="mt-5 space-y-2 text-sm leading-6 text-cloud/72">
                  <p>Status: {entry.status}</p>
                  <p>Files: {entry.fileNames.join(", ") || "Manual refresh"}</p>
                  <p>Tracked HS: {entry.trackedHsCodes.join(", ") || "None"}</p>
                  {entry.notes ? <p>{entry.notes}</p> : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl uppercase text-white">Supplier Review Queue</h2>
          <p className="text-sm uppercase tracking-[0.18em] text-cloud/60">
            {snapshot.suppliers.length} suppliers tracked
          </p>
        </div>

        <div className="grid gap-6">
          {snapshot.suppliers.map((supplier) => (
            <article className="panel rounded-[1.8rem] p-6" key={supplier.organizationId}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-mint/80">
                    {supplier.verificationTier} · {supplier.profileCompletenessScore}% complete
                  </p>
                  <h3 className="mt-3 font-display text-3xl uppercase text-white">
                    {supplier.organizationName}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-cloud/72">
                    {supplier.primaryCategory || "General"} · HS {supplier.hsCode || "Pending"} ·{" "}
                    {supplier.listingCount} listing(s)
                  </p>
                </div>
                <div className="rounded-full border border-white/15 px-3 py-2 text-xs uppercase tracking-[0.14em] text-cloud/75">
                  {supplier.approved ? "Approved" : supplier.searchable ? "Searchable" : "Held"}
                </div>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <InfoCard label="Contact" value={supplier.publicContact || "Pending"} />
                <InfoCard label="Searchable" value={supplier.searchable ? "Yes" : "No"} />
                <InfoCard label="Approved" value={supplier.approved ? "Yes" : "No"} />
              </div>

              <form action={reviewSupplierAction} className="mt-6 flex flex-wrap gap-3">
                <input name="organizationId" type="hidden" value={supplier.organizationId} />
                <button
                  className="rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                  name="decision"
                  value="approve"
                >
                  Approve As Verified
                </button>
                <button
                  className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                  name="decision"
                  value="basic"
                >
                  Keep As Basic
                </button>
                <button
                  className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                  name="decision"
                  value="hold"
                >
                  Hold Supplier
                </button>
              </form>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl uppercase text-white">Listing Moderation</h2>
          <p className="text-sm uppercase tracking-[0.18em] text-cloud/60">
            {snapshot.listings.length} listings tracked
          </p>
        </div>

        <div className="grid gap-6">
          {snapshot.listings.map((listing) => (
            <article className="panel rounded-[1.8rem] p-6" key={listing.listingId}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-mint/80">
                    {listing.category} · HS {listing.hsCode}
                  </p>
                  <h3 className="mt-3 font-display text-3xl uppercase text-white">{listing.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-cloud/72">
                    {listing.supplierName} · {listing.createdAtLabel}
                  </p>
                </div>
                <div className="rounded-full border border-white/15 px-3 py-2 text-xs uppercase tracking-[0.14em] text-cloud/75">
                  {listing.status}
                </div>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-2">
                <InfoCard label="Price context" value={listing.priceLabel} />
                <InfoCard label="Supplier" value={listing.supplierName} />
              </div>

              <form action={reviewListingAction} className="mt-6 flex flex-wrap gap-3">
                <input name="listingId" type="hidden" value={listing.listingId} />
                <button
                  className="rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                  name="decision"
                  value="publish"
                >
                  Publish
                </button>
                <button
                  className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                  name="decision"
                  value="pause"
                >
                  Pause
                </button>
                <button
                  className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                  name="decision"
                  value="archive"
                >
                  Archive
                </button>
              </form>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Banner({ text }: { text: string }) {
  return (
    <div className="mb-6 rounded-3xl border border-mint/25 bg-mint/10 p-4 text-sm leading-6 text-cloud/82">
      {text}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/78">
      <p className="text-xs uppercase tracking-[0.18em] text-mint/80">{label}</p>
      <p className="mt-2 text-2xl text-white">{value}</p>
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/78">
      <p className="text-xs uppercase tracking-[0.18em] text-mint/80">{label}</p>
      <p className="mt-2 text-white">{value}</p>
    </div>
  );
}
