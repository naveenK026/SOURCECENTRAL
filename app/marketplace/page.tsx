import Link from "next/link";

import { getMarketplaceListings } from "@/lib/data/repository";
import { getPreviewSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type MarketplacePageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function MarketplacePage({ searchParams }: MarketplacePageProps) {
  const session = getPreviewSession();
  const query = typeof searchParams?.q === "string" ? searchParams.q : "";
  const category = typeof searchParams?.category === "string" ? searchParams.category : "";
  const hsCode = typeof searchParams?.hs === "string" ? searchParams.hs : "";
  const welcome = typeof searchParams?.welcome === "string";
  const listings = await getMarketplaceListings({
    query,
    category,
    hsCode
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <div className="mb-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-5">
          <span className="eyebrow">Marketplace</span>
          <h1 className="font-display text-5xl uppercase leading-[0.95] text-white">
            Browse verified supplier signals, not just product rows.
          </h1>
          <p className="max-w-3xl text-base leading-7 text-cloud/72">
            This marketplace slice now combines live database-backed listings, curated demo supply,
            and enough structured commercial data to support the RFQ loop.
          </p>
          {welcome ? (
            <div className="rounded-3xl border border-mint/25 bg-mint/10 p-4 text-sm leading-6 text-cloud/82">
              Your account is active. Buyers can start browsing immediately while supplier
              onboarding deepens the trust layer behind each listing.
            </div>
          ) : null}
        </section>

        <section className="panel rounded-[2rem] p-6">
          <form className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="q">Search query</label>
              <input defaultValue={query} id="q" name="q" placeholder="Sodium bicarbonate" />
            </div>
            <div className="space-y-2">
              <label htmlFor="category">Category</label>
              <input defaultValue={category} id="category" name="category" placeholder="Engineering Goods" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="hs">HS code</label>
              <input defaultValue={hsCode} id="hs" name="hs" placeholder="2836.30" />
            </div>
            <div className="md:col-span-2 flex flex-wrap gap-3">
              <button className="rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
                Apply Filters
              </button>
              {session?.role !== "buyer" ? (
                <Link
                  className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                  href="/marketplace/list-product"
                >
                  Add Listing
                </Link>
              ) : null}
            </div>
          </form>
        </section>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm uppercase tracking-[0.18em] text-cloud/60">
          {listings.length} supplier listings surfaced
        </p>
        <p className="text-sm text-cloud/60">
          Visibility is driven by supplier trust data, commercial readiness, and HS-code alignment.
        </p>
      </div>

      {listings.length === 0 ? (
        <section className="panel rounded-[2rem] p-8 text-center">
          <h2 className="font-display text-3xl uppercase text-white">No listings matched that filter.</h2>
          <p className="mt-4 text-base leading-7 text-cloud/72">
            Try removing one filter or create the first supplier listing from the authenticated
            supplier flow.
          </p>
        </section>
      ) : (
        <section className="grid gap-6 lg:grid-cols-2">
          {listings.map((listing) => (
            <article className="panel rounded-[1.8rem] p-6" key={listing.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-mint/80">
                    {listing.category} · HS {listing.hsCode}
                  </p>
                  <h2 className="mt-3 font-display text-3xl uppercase text-white">{listing.title}</h2>
                </div>
                <span className="rounded-full border border-white/15 px-3 py-2 text-xs uppercase tracking-[0.14em] text-cloud/75">
                  {listing.verificationTier}
                </span>
              </div>

              <p className="mt-4 text-base leading-7 text-cloud/72">{listing.description}</p>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/80">
                  {listing.priceLabel}
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/80">
                  {listing.moqLabel}
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/80">
                  {listing.leadTimeLabel}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-cloud/68">
                <span>{listing.supplierName}</span>
                <span>•</span>
                <span>{listing.location || "India"}</span>
                <span>•</span>
                <span>{listing.createdAtLabel}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {listing.exportMarkets.slice(0, 4).map((market) => (
                  <span
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.12em] text-cloud/70"
                    key={market}
                  >
                    {market}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  className="rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                  href={listing.detailHref}
                >
                  View Listing
                </Link>
                <Link
                  className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                  href="/register?role=buyer"
                >
                  Start RFQ Path
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
