import Link from "next/link";

import { submitQuoteAction } from "@/app/dashboard/actions";
import { getDashboardData } from "@/lib/data/repository";
import { incoterms, paymentTerms, units } from "@/lib/domain/enums";
import { getPreviewSession } from "@/lib/session";

export const dynamic = "force-dynamic";

type DashboardPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = getPreviewSession();
  const quoteCreated = searchParams?.quote === "created";
  const quoteError = searchParams?.quote === "error";
  const rfqCreated = searchParams?.rfq === "created";

  if (!session) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <section className="panel rounded-[2rem] p-8 text-center">
          <span className="eyebrow">Session Needed</span>
          <h1 className="mt-5 font-display text-4xl uppercase text-white">
            Sign in to access the sourcing dashboard.
          </h1>
          <Link
            className="mt-8 inline-flex rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
            href="/login"
          >
            Login
          </Link>
        </section>
      </div>
    );
  }

  const data = await getDashboardData(session);

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <div className="mb-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-5">
          <span className="eyebrow">Dashboard</span>
          <h1 className="font-display text-5xl uppercase leading-[0.95] text-white">
            {session.role === "buyer" ? "Track RFQs and incoming quotes." : "Respond to buyer demand faster."}
          </h1>
          <p className="max-w-3xl text-base leading-7 text-cloud/72">
            This dashboard is the first operating layer above the marketplace. Buyers can monitor
            RFQs and compare quotes. Suppliers can review inbound requests and answer them inline.
          </p>
        </section>
        <section className="panel rounded-[2rem] p-6">
          <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Active organization</p>
          <p className="mt-3 text-2xl text-white">{data.organizationName}</p>
          <p className="mt-3 text-sm leading-6 text-cloud/72">
            Role: {session.role} · Persistence: {session.storageMode === "prisma" ? "Prisma + Supabase" : session.storageMode}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              className="rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
              href="/marketplace"
            >
              Open Marketplace
            </Link>
            {session.role !== "buyer" ? (
              <Link
                className="rounded-full border border-white/15 px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                href="/marketplace/list-product"
              >
                Add Listing
              </Link>
            ) : null}
          </div>
        </section>
      </div>

      {rfqCreated ? (
        <Banner tone="success" text="RFQ submitted. The supplier can now see it in their inbox and respond with a quote." />
      ) : null}
      {quoteCreated ? (
        <Banner tone="success" text="Quote submitted. Buyers can now review it from their dashboard." />
      ) : null}
      {quoteError ? (
        <Banner tone="error" text="We couldn&apos;t submit that quote. Please review the form and try again." />
      ) : null}

      {session.role === "buyer" ? (
        <BuyerDashboard
          rfqs={data.buyerRfqs}
          savedBriefs={data.savedBriefs}
          shortlistedListings={data.shortlistedListings}
        />
      ) : (
        <SupplierDashboard rfqs={data.supplierRfqs} organizationId={session.organizationId} />
      )}
    </div>
  );
}

function BuyerDashboard({
  rfqs,
  savedBriefs,
  shortlistedListings
}: {
  rfqs: Awaited<ReturnType<typeof getDashboardData>>["buyerRfqs"];
  savedBriefs: Awaited<ReturnType<typeof getDashboardData>>["savedBriefs"];
  shortlistedListings: Awaited<ReturnType<typeof getDashboardData>>["shortlistedListings"];
}) {
  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <article className="panel rounded-[1.8rem] p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl uppercase text-white">Saved Briefs</h2>
            <Link className="text-xs uppercase tracking-[0.18em] text-cloud/60" href="/productpedia">
              ProductPedia
            </Link>
          </div>
          {savedBriefs.length === 0 ? (
            <p className="mt-5 text-sm leading-6 text-cloud/70">
              Save intelligence briefs from ProductPedia to build buyer memory and return to key
              sourcing tracks quickly.
            </p>
          ) : (
            <div className="mt-5 grid gap-4">
              {savedBriefs.map((brief) => (
                <Link
                  className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5 transition duration-200 hover:border-mint/30 hover:bg-white/[0.08]"
                  href={brief.href}
                  key={brief.id}
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-mint/80">
                    {brief.intelligenceModeLabel}
                  </p>
                  <h3 className="mt-3 text-lg text-white">{brief.productName}</h3>
                  <p className="mt-2 text-sm leading-6 text-cloud/72">{brief.summary}</p>
                  <div className="mt-4 space-y-2 text-sm text-cloud/72">
                    <p>{brief.supplierMatchCountLabel}</p>
                    <p>{brief.confidenceLabel || "Confidence note stored with the brief"}</p>
                    <p>Saved {brief.savedAtLabel}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </article>

        <article className="panel rounded-[1.8rem] p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl uppercase text-white">Shortlisted Matches</h2>
            <Link className="text-xs uppercase tracking-[0.18em] text-cloud/60" href="/marketplace">
              Marketplace
            </Link>
          </div>
          {shortlistedListings.length === 0 ? (
            <p className="mt-5 text-sm leading-6 text-cloud/70">
              Shortlist supplier matches from ProductPedia when a brief turns into a real buying
              path.
            </p>
          ) : (
            <div className="mt-5 grid gap-4">
              {shortlistedListings.map((item) => (
                <Link
                  className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5 transition duration-200 hover:border-mint/30 hover:bg-white/[0.08]"
                  href={item.href}
                  key={item.id}
                >
                  <p className="text-[11px] uppercase tracking-[0.18em] text-mint/80">
                    {item.verificationTier || "Supplier match"}
                  </p>
                  <h3 className="mt-3 text-lg text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-cloud/72">{item.supplierName}</p>
                  <div className="mt-4 space-y-2 text-sm text-cloud/72">
                    <p>{item.priceLabel || "Price context saved"}</p>
                    <p>{item.leadTimeLabel || "Lead time context saved"}</p>
                    <p>Saved {item.savedAtLabel}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </article>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl uppercase text-white">Buyer RFQs</h2>
        <p className="text-sm uppercase tracking-[0.18em] text-cloud/60">{rfqs.length} RFQs tracked</p>
      </div>

      {rfqs.length === 0 ? (
        <EmptyState
          title="No RFQs yet"
          body="Start from the marketplace detail pages and submit your first sourcing request."
          href="/marketplace"
          cta="Browse Listings"
        />
      ) : (
        <div className="grid gap-6">
          {rfqs.map((rfq) => (
            <article className="panel rounded-[1.8rem] p-6" key={rfq.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-mint/80">{rfq.status}</p>
                  <h3 className="mt-3 font-display text-3xl uppercase text-white">{rfq.productTitle}</h3>
                  <p className="mt-3 text-sm leading-6 text-cloud/72">
                    Supplier target: {rfq.supplierName} · {rfq.quantityLabel}
                  </p>
                </div>
                <span className="rounded-full border border-white/15 px-3 py-2 text-xs uppercase tracking-[0.14em] text-cloud/75">
                  {rfq.createdAtLabel}
                </span>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <StatCard label="Target price" value={rfq.targetPriceLabel || "Not set"} />
                <StatCard label="Destination" value={rfq.destinationPort || "Not set"} />
                <StatCard label="Delivery" value={rfq.deliveryDateLabel || "Flexible"} />
              </div>

              <div className="mt-6 rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Notes</p>
                <p className="mt-3 text-sm leading-6 text-cloud/72">{rfq.notes || "No buyer notes added."}</p>
              </div>

              <div className="mt-6">
                <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Quote responses</p>
                {rfq.quotes.length === 0 ? (
                  <p className="mt-3 text-sm leading-6 text-cloud/70">
                    No supplier quote yet. The RFQ is visible to the target supplier in their dashboard.
                  </p>
                ) : (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {rfq.quotes.map((quote) => (
                      <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5" key={quote.id}>
                        <p className="text-sm font-semibold text-white">{quote.supplierName}</p>
                        <div className="mt-4 space-y-2 text-sm leading-6 text-cloud/72">
                          <p>{quote.priceLabel}</p>
                          <p>{quote.moqLabel}</p>
                          <p>{quote.leadTimeLabel}</p>
                          <p>Incoterm: {quote.incoterm || "On request"}</p>
                          <p>Payment: {quote.paymentTerm || "On request"}</p>
                        </div>
                        <p className="mt-4 text-xs uppercase tracking-[0.14em] text-cloud/55">
                          {quote.createdAtLabel}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function SupplierDashboard({
  rfqs,
  organizationId
}: {
  rfqs: Awaited<ReturnType<typeof getDashboardData>>["supplierRfqs"];
  organizationId: string;
}) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl uppercase text-white">Supplier RFQ Inbox</h2>
        <p className="text-sm uppercase tracking-[0.18em] text-cloud/60">{rfqs.length} inbound requests</p>
      </div>

      {rfqs.length === 0 ? (
        <EmptyState
          title="No RFQs yet"
          body="Once buyers submit requests from your listings, they’ll appear here for response."
          href="/marketplace/list-product"
          cta="Add Listing"
        />
      ) : (
        <div className="grid gap-6">
          {rfqs.map((rfq) => {
            const existingQuote = rfq.quotes.find(
              (quote) => quote.supplierOrganizationId === organizationId
            );

            return (
              <article className="panel rounded-[1.8rem] p-6" key={rfq.id}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-mint/80">{rfq.status}</p>
                    <h3 className="mt-3 font-display text-3xl uppercase text-white">{rfq.productTitle}</h3>
                    <p className="mt-3 text-sm leading-6 text-cloud/72">
                      Buyer: {rfq.buyerOrganizationName} · {rfq.quantityLabel}
                    </p>
                  </div>
                  <span className="rounded-full border border-white/15 px-3 py-2 text-xs uppercase tracking-[0.14em] text-cloud/75">
                    {rfq.createdAtLabel}
                  </span>
                </div>

                <div className="mt-6 grid gap-3 md:grid-cols-3">
                  <StatCard label="Target price" value={rfq.targetPriceLabel || "Not set"} />
                  <StatCard label="Destination" value={rfq.destinationPort || "Not set"} />
                  <StatCard
                    label="Certifications"
                    value={
                      rfq.certificationRequirements.length > 0
                        ? rfq.certificationRequirements.join(", ")
                        : "No special requirement"
                    }
                  />
                </div>

                <div className="mt-6 rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Buyer notes</p>
                  <p className="mt-3 text-sm leading-6 text-cloud/72">{rfq.notes || "No notes added."}</p>
                </div>

                {existingQuote ? (
                  <div className="mt-6 rounded-[1.6rem] border border-mint/25 bg-mint/10 p-5">
                    <p className="text-sm font-semibold text-white">Quote already sent</p>
                    <div className="mt-3 space-y-2 text-sm leading-6 text-cloud/82">
                      <p>{existingQuote.priceLabel}</p>
                      <p>{existingQuote.moqLabel}</p>
                      <p>{existingQuote.leadTimeLabel}</p>
                    </div>
                  </div>
                ) : (
                  <form action={submitQuoteAction} className="mt-6 space-y-5 rounded-[1.8rem] border border-white/10 bg-white/5 p-6">
                    <input name="rfqId" type="hidden" value={rfq.id} />
                    <div className="grid gap-4 md:grid-cols-4">
                      <FieldInput id={`price-${rfq.id}`} label="Price" name="price" placeholder="220" />
                      <FieldSelect
                        defaultValue="USD"
                        id={`currency-${rfq.id}`}
                        label="Currency"
                        name="currency"
                        options={["USD", "INR", "EUR", "AED"]}
                      />
                      <FieldSelect
                        defaultValue="MT"
                        id={`priceUnit-${rfq.id}`}
                        label="Unit"
                        name="priceUnit"
                        options={units}
                      />
                      <FieldInput id={`lead-${rfq.id}`} label="Lead time" name="leadTimeDays" placeholder="18" />
                    </div>

                    <div className="grid gap-4 md:grid-cols-4">
                      <FieldInput id={`moq-${rfq.id}`} label="MOQ" name="moq" placeholder="25" />
                      <FieldSelect
                        defaultValue="MT"
                        id={`moqUnit-${rfq.id}`}
                        label="MOQ unit"
                        name="moqUnit"
                        options={units}
                      />
                      <FieldSelect
                        defaultValue="FOB"
                        id={`incoterm-${rfq.id}`}
                        label="Incoterm"
                        name="incoterm"
                        options={incoterms}
                      />
                      <FieldSelect
                        defaultValue="T/T"
                        id={`payment-${rfq.id}`}
                        label="Payment"
                        name="paymentTerm"
                        options={paymentTerms}
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor={`notes-${rfq.id}`}>Quote notes</label>
                      <textarea
                        id={`notes-${rfq.id}`}
                        name="notes"
                        placeholder="Clarify validity, certification support, sample policy, or shipment assumptions."
                        rows={3}
                      />
                    </div>

                    <button className="rounded-full bg-mint px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
                      Send Quote
                    </button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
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

function EmptyState({
  title,
  body,
  href,
  cta
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="panel rounded-[2rem] p-8 text-center">
      <h3 className="font-display text-3xl uppercase text-white">{title}</h3>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-cloud/72">{body}</p>
      <Link
        className="mt-8 inline-flex rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
        href={href}
      >
        {cta}
      </Link>
    </div>
  );
}

function Banner({ tone, text }: { tone: "success" | "error"; text: string }) {
  return (
    <div
      className={`mb-6 rounded-3xl border p-4 text-sm leading-6 ${
        tone === "success"
          ? "border-mint/25 bg-mint/10 text-cloud/82"
          : "border-red-400/20 bg-red-500/10 text-cloud/82"
      }`}
    >
      {text}
    </div>
  );
}

function FieldInput({
  id,
  label,
  name,
  placeholder
}: {
  id: string;
  label: string;
  name: string;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} placeholder={placeholder} required />
    </div>
  );
}

function FieldSelect({
  defaultValue,
  id,
  label,
  name,
  options
}: {
  defaultValue: string;
  id: string;
  label: string;
  name: string;
  options: readonly string[];
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id}>{label}</label>
      <select defaultValue={defaultValue} id={id} name={name} required>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
