import Link from "next/link";

import { submitRfqAction } from "@/app/marketplace/product/[id]/actions";
import { getMarketplaceListingById } from "@/lib/data/repository";
import { incoterms, units } from "@/lib/domain/enums";
import { getPreviewSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type ProductDetailPageProps = {
  params: {
    id: string;
  };
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function ProductDetailPage({ params, searchParams }: ProductDetailPageProps) {
  const session = getPreviewSession();
  const listing = await getMarketplaceListingById(params.id);
  const created = typeof searchParams?.created === "string";
  const rfqError = typeof searchParams?.rfq === "string";

  if (!listing) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <section className="panel rounded-[2rem] p-8 text-center">
          <span className="eyebrow">Listing Not Found</span>
          <h1 className="mt-5 font-display text-4xl uppercase text-white">
            We couldn&apos;t find that marketplace listing.
          </h1>
          <Link
            className="mt-8 inline-flex rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
            href="/marketplace"
          >
            Back To Marketplace
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="panel rounded-[2rem] p-8">
          <span className="eyebrow">
            {listing.category} · HS {listing.hsCode}
          </span>
          <h1 className="mt-5 font-display text-5xl uppercase leading-[0.95] text-white">
            {listing.title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-cloud/72">{listing.description}</p>

          {created ? (
            <div className="mt-6 rounded-3xl border border-mint/25 bg-mint/10 p-4 text-sm leading-6 text-cloud/82">
              Listing published. This record is now available in marketplace browse and can be used
              as the next handoff into the RFQ flow.
            </div>
          ) : null}

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/78">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Price</p>
              <p className="mt-2 text-white">{listing.priceLabel}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/78">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">MOQ</p>
              <p className="mt-2 text-white">{listing.moqLabel}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/78">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Lead time</p>
              <p className="mt-2 text-white">{listing.leadTimeLabel}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-cloud/78">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Verification</p>
              <p className="mt-2 text-white">{listing.verificationTier}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Commercial terms</p>
              <div className="mt-4 space-y-3 text-sm leading-6 text-cloud/76">
                <p>Incoterm: {listing.incoterm || "On request"}</p>
                <p>Payment term: {listing.paymentTerm || "On request"}</p>
                <p>Availability: {listing.availabilityStatus || "On request"}</p>
                <p>Capacity: {listing.monthlyCapacityLabel || "On request"}</p>
              </div>
            </div>

            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Supplier context</p>
              <div className="mt-4 space-y-3 text-sm leading-6 text-cloud/76">
                <p>Supplier: {listing.supplierName}</p>
                <p>Profile status: {listing.supplierProfileStatus || "Profile available"}</p>
                <p>Location: {listing.location || "India"}</p>
                <p>Contact: {listing.supplierContact || "Contact available after auth"}</p>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Export markets</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {listing.exportMarkets.map((market) => (
                <span
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.12em] text-cloud/70"
                  key={market}
                >
                  {market}
                </span>
              ))}
            </div>
          </div>
        </section>

        <aside className="panel rounded-[2rem] p-8">
          <span className="eyebrow">Next Action</span>
          <h2 className="mt-5 font-display text-3xl uppercase leading-tight text-white">
            Move from listing intelligence into a real sourcing request.
          </h2>
          <p className="mt-4 text-base leading-7 text-cloud/72">
            The detail page now has the structured commercial data needed for buyer RFQ submission
            and supplier quote response.
          </p>

          {session?.role === "buyer" && listing.supplierOrganizationId ? (
            <form action={submitRfqAction} className="mt-8 space-y-5 rounded-[1.8rem] border border-white/10 bg-white/5 p-6">
              <input name="listingId" type="hidden" value={listing.id} />
              {rfqError ? (
                <div className="rounded-3xl border border-red-400/20 bg-red-500/10 p-4 text-sm leading-6 text-cloud/82">
                  We couldn&apos;t submit that RFQ. Please review the fields and try again.
                </div>
              ) : null}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="quantity">Quantity required</label>
                  <input id="quantity" name="quantity" placeholder="25" required />
                </div>
                <div className="space-y-2">
                  <label htmlFor="quantityUnit">Unit</label>
                  <select defaultValue={listing.priceUnit || "UNIT"} id="quantityUnit" name="quantityUnit" required>
                    {units.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="targetPrice">Target price</label>
                  <input id="targetPrice" name="targetPrice" placeholder={listing.priceMin?.toString() || "220"} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="targetPriceCurrency">Currency</label>
                  <select defaultValue={listing.priceCurrency || "USD"} id="targetPriceCurrency" name="targetPriceCurrency" required>
                    <option value="USD">USD</option>
                    <option value="INR">INR</option>
                    <option value="EUR">EUR</option>
                    <option value="AED">AED</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="deliveryDate">Required delivery date</label>
                  <input id="deliveryDate" name="deliveryDate" type="date" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="destinationPort">Destination port</label>
                  <input id="destinationPort" name="destinationPort" placeholder="Jebel Ali" required />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="incotermPreference">Incoterm preference</label>
                  <select defaultValue={listing.incoterm || "FOB"} id="incotermPreference" name="incotermPreference">
                    {incoterms.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="certificationRequirements">Certification requirements</label>
                  <input
                    id="certificationRequirements"
                    name="certificationRequirements"
                    placeholder="ISO 9001, REACH"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="notes">Additional notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  placeholder="Share packaging, sample, compliance, or shipment assumptions."
                  rows={4}
                />
              </div>

              <button className="w-full rounded-full bg-mint px-5 py-3 text-center text-sm font-semibold uppercase tracking-[0.14em] text-ink">
                Submit RFQ
              </button>
            </form>
          ) : session?.role === "buyer" ? (
            <div className="mt-8 rounded-[1.8rem] border border-white/10 bg-white/5 p-6 text-sm leading-6 text-cloud/72">
              This listing is part of the curated launch seed set, so it&apos;s visible for market
              context but not yet tied to a live supplier inbox. Submit RFQs against authenticated
              supplier listings to test the full loop.
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              <Link
                className="block rounded-full bg-mint px-5 py-3 text-center text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                href="/login?role=buyer"
              >
                Login As Buyer To RFQ
              </Link>
              <Link
                className="block rounded-full border border-white/15 px-5 py-3 text-center text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                href="/register?role=buyer"
              >
                Create Buyer Account
              </Link>
            </div>
          )}

          <div className="mt-4 space-y-4">
            <Link
              className="block rounded-full border border-white/15 px-5 py-3 text-center text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
              href="/marketplace"
            >
              Back To Marketplace
            </Link>
            {session?.role !== "buyer" ? (
              <Link
                className="block rounded-full border border-white/15 px-5 py-3 text-center text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                href="/marketplace/list-product"
              >
                Add Another Listing
              </Link>
            ) : (
              <Link
                className="block rounded-full border border-white/15 px-5 py-3 text-center text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                href="/dashboard"
              >
                Open Dashboard
              </Link>
            )}
          </div>

          <div className="mt-8 rounded-[1.6rem] border border-white/10 bg-white/5 p-5 text-sm leading-6 text-cloud/72">
            Ports of shipment: {(listing.portsOfShipment || []).join(", ") || "On request"}
          </div>
        </aside>
      </div>
    </div>
  );
}
