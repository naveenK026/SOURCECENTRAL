import Link from "next/link";

import { buildSequence, marketStats, platformPillars } from "@/lib/data/site-content";
import { getPreviewSession } from "@/lib/session";

export default function HomePage() {
  const previewSession = getPreviewSession();
  const activeCtaHref =
    previewSession?.role === "buyer"
      ? "/marketplace"
      : previewSession?.role
        ? "/marketplace/list-product"
        : "/register?role=buyer";

  return (
    <div className="pb-24">
      <section className="grid-lines border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1.2fr_0.8fr] lg:py-28">
          <div className="space-y-8">
            <span className="eyebrow">India&apos;s Intelligence-Led B2B Sourcing Platform</span>
            <div className="space-y-5">
              <h1 className="max-w-4xl font-display text-5xl uppercase leading-[0.92] tracking-tight text-white md:text-7xl">
                The India sourcing infrastructure buyers actually needed.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-cloud/78">
                SourceCentral combines supplier verification, trade intelligence, and RFQ workflow
                into one platform so buyers can move from uncertainty to action without stitching
                together five disconnected tools.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                className="rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                href={activeCtaHref}
              >
                {previewSession?.role === "buyer"
                  ? "Browse Marketplace"
                  : previewSession?.role
                    ? "List a Product"
                    : "Start Sourcing"}
              </Link>
              <Link
                className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-cloud"
                href="/register?role=supplier"
              >
                List Your Products
              </Link>
            </div>
            {previewSession ? (
              <div className="rounded-3xl border border-mint/25 bg-mint/10 p-4 text-sm text-cloud/85">
                Connected session: <strong>{previewSession.organizationName}</strong> on{" "}
                <strong>{previewSession.storageMode === "prisma" ? "Prisma + Supabase" : "local preview"}</strong>{" "}
                persistence.
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {marketStats.map((stat) => (
                <div className="panel rounded-3xl p-5" key={stat.label}>
                  <p className="text-3xl font-semibold text-white">{stat.value}</p>
                  <p className="mt-2 text-sm uppercase tracking-[0.14em] text-cloud/60">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel relative overflow-hidden rounded-[2rem] p-8 shadow-glow">
            <div className="absolute inset-0 bg-mesh-glow opacity-80" />
            <div className="relative space-y-8">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-mint/85">Sprint 1 focus</p>
                <h2 className="mt-3 font-display text-3xl uppercase leading-tight text-white">
                  Foundation before flourish.
                </h2>
              </div>
              <div className="space-y-4">
                {buildSequence.map((step, index) => (
                  <div
                    className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"
                    key={step}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mint text-sm font-bold text-ink">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-white">{step}</p>
                      <p className="text-sm text-cloud/70">
                        {index === 0
                          ? "Schema, auth model, storage, and session basics."
                          : index === 1
                            ? "Role-aware account flow and email verification path."
                            : index === 2
                              ? "Supplier trust data needed for marketplace quality."
                              : index === 3
                                ? "Listings, browse, and RFQ initiation."
                                : index === 4
                                  ? "Trade intelligence brief with supplier handoff."
                                  : "Dashboards, moderation, and workflow depth."}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20" id="platform">
        <div className="mb-12 max-w-3xl space-y-4">
          <span className="eyebrow">Platform Thesis</span>
          <h2 className="font-display text-4xl uppercase leading-tight text-white md:text-5xl">
            Verification, intelligence, and transaction workflow in one layer.
          </h2>
          <p className="text-lg leading-8 text-cloud/72">
            The product only works if the intelligence layer leads directly into real supplier
            action. That is why the build starts with supplier trust data and a usable sourcing
            loop instead of a shallow brochure site.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {platformPillars.map((pillar) => (
            <article className="panel rounded-[1.8rem] p-8" key={pillar.title}>
              <p className="mb-4 text-sm uppercase tracking-[0.18em] text-mint/85">Pillar</p>
              <h3 className="font-display text-2xl uppercase text-white">{pillar.title}</h3>
              <p className="mt-4 text-base leading-7 text-cloud/72">{pillar.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20" id="sequence">
        <div className="panel rounded-[2rem] p-8 md:p-12">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-4">
              <span className="eyebrow">Execution Order</span>
              <h2 className="font-display text-4xl uppercase leading-tight text-white">
                The first product promise we need to prove.
              </h2>
              <p className="text-base leading-7 text-cloud/72">
                A buyer finds a credible Indian supplier, understands enough context to move
                forward, sends an RFQ, and receives a response. Everything in the first build has
                to serve that loop.
              </p>
            </div>
            <div className="grid gap-4">
              {[
                "Supplier minimum trust profile",
                "Product listing creation",
                "Marketplace browse and detail pages",
                "RFQ submission",
                "ProductPedia v1 summary with supplier match"
              ].map((item) => (
                <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4" key={item}>
                  <p className="font-medium text-white">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6" id="sprint">
        <div className="rounded-[2rem] border border-mint/20 bg-mint/10 p-8 md:p-12">
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <span className="eyebrow">Sprint 1</span>
              <h2 className="mt-4 font-display text-4xl uppercase leading-tight text-white">
                Build the backbone before the marketplace.
              </h2>
              <p className="mt-4 max-w-3xl text-base leading-7 text-cloud/74">
                This first slice now includes the app foundation, a live database-backed product
                skeleton, and an onboarding flow that persists accounts while drafts stay smooth
                across steps.
              </p>
            </div>
            <Link
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
              href="/register?role=supplier"
            >
              Preview Supplier Flow
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
