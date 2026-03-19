import Link from "next/link";

import { createListingAction } from "@/app/marketplace/list-product/actions";
import { getSupplierProfileSnapshot } from "@/lib/data/repository";
import { businessCategories, incoterms, paymentTerms, units } from "@/lib/domain/enums";
import { getPreviewSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type ListProductPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function ListProductPage({ searchParams }: ListProductPageProps) {
  const session = getPreviewSession();
  const hasError = typeof searchParams?.error === "string";

  if (!session) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <section className="panel rounded-[2rem] p-8 text-center">
          <span className="eyebrow">Supplier Access Needed</span>
          <h1 className="mt-5 font-display text-4xl uppercase text-white">
            Sign in as a supplier to create a listing.
          </h1>
          <Link
            className="mt-8 inline-flex rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
            href="/login?role=supplier"
          >
            Login As Supplier
          </Link>
        </section>
      </div>
    );
  }

  if (session.role === "buyer") {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <section className="panel rounded-[2rem] p-8 text-center">
          <span className="eyebrow">Buyer Session</span>
          <h1 className="mt-5 font-display text-4xl uppercase text-white">
            Buyers can browse and RFQ. Suppliers create listings.
          </h1>
          <Link
            className="mt-8 inline-flex rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
            href="/marketplace"
          >
            Browse Marketplace
          </Link>
        </section>
      </div>
    );
  }

  const snapshot = await getSupplierProfileSnapshot(session);

  if (!snapshot || snapshot.completenessScore < 40) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <section className="panel rounded-[2rem] p-8">
          <span className="eyebrow">Profile First</span>
          <h1 className="mt-5 font-display text-4xl uppercase text-white">
            Complete the supplier trust profile before publishing listings.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-cloud/72">
            We need the minimum supplier trust fields before listings go live, otherwise the
            marketplace quality degrades immediately.
          </p>
          <Link
            className="mt-8 inline-flex rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
            href="/profile/complete?role=supplier"
          >
            Complete Supplier Profile
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr]">
        <aside className="panel rounded-[2rem] p-8">
          <span className="eyebrow">Listing Readiness</span>
          <h1 className="mt-5 font-display text-4xl uppercase leading-tight text-white">
            Publish the first marketplace listing.
          </h1>
          <p className="mt-4 text-base leading-7 text-cloud/72">
            Your supplier profile is saved and ready for the marketplace layer. This screen
            captures the launch-grade listing fields we need for browse, detail, and RFQ flows.
          </p>

          <div className="mt-8 space-y-4">
            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Organization</p>
              <p className="mt-2 text-xl text-white">{snapshot.organizationName}</p>
              <p className="mt-2 text-sm leading-6 text-cloud/70">
                {snapshot.completenessScore}% profile completion · {snapshot.verificationStage}
              </p>
            </div>

            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Category baseline</p>
              <p className="mt-2 text-xl text-white">
                {snapshot.businessCategory || snapshot.draft.primaryCategory || "General"}
              </p>
              <p className="mt-2 text-sm leading-6 text-cloud/70">
                Default HS code hint: {snapshot.draft.hsCode || "Add the strongest product HS code"}
              </p>
            </div>

            {hasError ? (
              <div className="rounded-[1.6rem] border border-red-400/20 bg-red-500/10 p-5 text-sm leading-6 text-cloud/82">
                We couldn&apos;t create the listing from that submission. Please review the required
                fields and try again.
              </div>
            ) : null}
          </div>
        </aside>

        <section className="panel rounded-[2rem] p-8">
          <div className="mb-8">
            <span className="eyebrow">Marketplace Listing</span>
            <h2 className="mt-5 font-display text-3xl uppercase text-white">
              Commercial and product details
            </h2>
          </div>

          <form action={createListingAction} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="title">Product title</label>
                <input id="title" name="title" placeholder="Sodium Bicarbonate Industrial Grade" required />
              </div>
              <div className="space-y-2">
                <label htmlFor="category">Category</label>
                <select
                  defaultValue={snapshot.draft.primaryCategory || snapshot.businessCategory || ""}
                  id="category"
                  name="category"
                  required
                >
                  <option disabled value="">
                    Select category
                  </option>
                  {businessCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="hsCode">HS code</label>
                <input
                  defaultValue={snapshot.draft.hsCode || ""}
                  id="hsCode"
                  name="hsCode"
                  placeholder="2836.30"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="imageUrl">Product image URL</label>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  placeholder="https://images.example.com/product.jpg"
                  type="url"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe what the buyer is getting, what standards you meet, and where the product fits."
                required
                rows={5}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-4">
              <div className="space-y-2">
                <label htmlFor="priceMin">Price min</label>
                <input id="priceMin" name="priceMin" placeholder="180" />
              </div>
              <div className="space-y-2">
                <label htmlFor="priceMax">Price max</label>
                <input id="priceMax" name="priceMax" placeholder="235" />
              </div>
              <div className="space-y-2">
                <label htmlFor="priceCurrency">Currency</label>
                <select defaultValue="USD" id="priceCurrency" name="priceCurrency">
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="EUR">EUR</option>
                  <option value="AED">AED</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="priceUnit">Price unit</label>
                <select defaultValue="MT" id="priceUnit" name="priceUnit">
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-4">
              <div className="space-y-2">
                <label htmlFor="moq">MOQ</label>
                <input defaultValue={snapshot.draft.minimumOrderQuantity || ""} id="moq" name="moq" required />
              </div>
              <div className="space-y-2">
                <label htmlFor="moqUnit">MOQ unit</label>
                <select defaultValue={snapshot.draft.moqUnit || "MT"} id="moqUnit" name="moqUnit" required>
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="leadTimeDays">Lead time (days)</label>
                <input
                  defaultValue={snapshot.draft.leadTimeDays || ""}
                  id="leadTimeDays"
                  name="leadTimeDays"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="availabilityStatus">Availability</label>
                <select defaultValue="MADE_TO_ORDER" id="availabilityStatus" name="availabilityStatus">
                  <option value="IN_STOCK">In Stock</option>
                  <option value="MADE_TO_ORDER">Made to Order</option>
                  <option value="SEASONAL">Seasonal</option>
                  <option value="TEMPORARILY_UNAVAILABLE">Temporarily Unavailable</option>
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="incoterm">Primary Incoterm</label>
                <select defaultValue={snapshot.draft.incoterm || "FOB"} id="incoterm" name="incoterm" required>
                  {incoterms.map((term) => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="paymentTerm">Primary payment term</label>
                <select
                  defaultValue={snapshot.draft.paymentTerm || "T/T"}
                  id="paymentTerm"
                  name="paymentTerm"
                  required
                >
                  {paymentTerms.map((term) => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="exportMarkets">Export markets</label>
                <input
                  id="exportMarkets"
                  name="exportMarkets"
                  placeholder="UAE, Italy, Saudi Arabia"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="portsOfShipment">Ports of shipment</label>
                <input
                  id="portsOfShipment"
                  name="portsOfShipment"
                  placeholder="Mundra, Nhava Sheva"
                  required
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="monthlyCapacity">Monthly capacity</label>
                <input id="monthlyCapacity" name="monthlyCapacity" placeholder="1200" />
              </div>
              <div className="space-y-2">
                <label htmlFor="monthlyCapacityUnit">Capacity unit</label>
                <select defaultValue="MT" id="monthlyCapacityUnit" name="monthlyCapacityUnit">
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button className="w-full rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
              Publish Listing
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
