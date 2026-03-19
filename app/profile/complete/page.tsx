import Link from "next/link";

import { saveSupplierProfile } from "@/app/profile/complete/actions";
import { getSupplierProfileSnapshot } from "@/lib/data/repository";
import {
  businessCategories,
  employeeRanges,
  incoterms,
  paymentTerms,
  resolveRole,
  roleLabel,
  units,
  type PlatformRole
} from "@/lib/domain/enums";
import {
  computeSupplierCompleteness,
  isSupplierFlow,
  verificationStage
} from "@/lib/domain/profile";
import { getOnboardingDraft, getPreviewSession, getSupplierProfileDraft } from "@/lib/session";

export const dynamic = "force-dynamic";

type ProfileCompletePageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function ProfileCompletePage({ searchParams }: ProfileCompletePageProps) {
  const onboardingDraft = getOnboardingDraft();
  const supplierDraft = getSupplierProfileDraft();
  const session = getPreviewSession();
  const requestedRole = resolveRole(
    typeof searchParams?.role === "string"
      ? searchParams.role
      : onboardingDraft?.role || session?.role
  );

  if (!onboardingDraft && !session) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <section className="panel rounded-[2rem] p-8 text-center">
          <span className="eyebrow">No Draft Found</span>
          <h1 className="mt-5 font-display text-4xl uppercase text-white">
            Start from registration first.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-cloud/72">
            The profile-completion path depends on the onboarding draft created during
            registration.
          </p>
          <Link
            className="mt-8 inline-flex rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
            href={`/register?role=${requestedRole}`}
          >
            Go To Register
          </Link>
        </section>
      </div>
    );
  }

  const snapshot = session ? await getSupplierProfileSnapshot(session) : null;
  const mergedDraft = snapshot?.draft || supplierDraft || {};
  const score = snapshot?.completenessScore ?? computeSupplierCompleteness(mergedDraft);
  const saved = typeof searchParams?.saved === "string";
  const organizationName =
    snapshot?.organizationName || session?.organizationName || onboardingDraft?.legalName || "Supplier";

  if (!isSupplierFlow(requestedRole)) {
    return (
      <BuyerProfilePlaceholder
        businessCategory={onboardingDraft?.businessCategory}
        contact={session?.email || onboardingDraft?.email}
        organizationName={organizationName}
        requestedRole={requestedRole}
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr]">
        <aside className="panel rounded-[2rem] p-8">
          <span className="eyebrow">Supplier Trust Path</span>
          <h1 className="mt-5 font-display text-4xl uppercase leading-tight text-white">
            Minimum searchable supplier profile.
          </h1>
          <p className="mt-4 text-base leading-7 text-cloud/72">
            This flow captures the fields needed to make a supplier searchable, reviewable, and
            ready for listing creation in the next sprint.
          </p>

          <div className="mt-8 space-y-4">
            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Organization</p>
              <p className="mt-2 text-xl text-white">{organizationName}</p>
              <p className="mt-2 text-sm leading-6 text-cloud/70">
                {(session?.fullName || onboardingDraft?.fullName || "Primary contact") +
                  " · " +
                  (session?.email || onboardingDraft?.email || "No contact yet")}
              </p>
            </div>

            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Current stage</p>
              <p className="mt-2 text-xl text-white">
                {snapshot?.verificationStage || verificationStage(score)}
              </p>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-mint"
                  style={{ width: `${Math.max(score, 6)}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-cloud/70">{score}% completion on the launch profile.</p>
            </div>

            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Launch checklist</p>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-cloud/72">
                <li>Company identity from registration</li>
                <li>Production category and HS code</li>
                <li>MOQ and lead time</li>
                <li>Commercial terms</li>
                <li>Public contact channel</li>
              </ul>
            </div>

            {saved ? (
              <div className="rounded-[1.6rem] border border-mint/25 bg-mint/10 p-5 text-sm leading-6 text-cloud/82">
                Supplier draft saved. This profile is now persisted through the shared data layer
                and can be used to create marketplace listings.
              </div>
            ) : null}

            {score >= 40 ? (
              <Link
                className="inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink"
                href="/marketplace/list-product"
              >
                Create Product Listing
              </Link>
            ) : null}
          </div>
        </aside>

        <section className="panel rounded-[2rem] p-8">
          <div className="mb-8">
            <span className="eyebrow">Step 2</span>
            <h2 className="mt-5 font-display text-3xl uppercase text-white">
              Production and commercial readiness
            </h2>
            <p className="mt-3 text-sm leading-6 text-cloud/70">
              The PRD asks for a very rich supplier model. This first slice intentionally keeps the
              form focused on the fields required for trust and searchability.
            </p>
          </div>

          <form action={saveSupplierProfile} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <FieldInput
                defaultValue={mergedDraft.yearEstablished}
                id="yearEstablished"
                label="Year established"
                placeholder="2018"
              />
              <FieldSelect
                defaultValue={mergedDraft.employeeRange || ""}
                id="employeeRange"
                label="Number of employees"
                options={employeeRanges}
                placeholder="Select range"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <FieldInput
                defaultValue={mergedDraft.exportExperience}
                id="exportExperience"
                label="Export experience"
                placeholder="5 years, GCC + EU markets"
              />
              <FieldSelect
                defaultValue={mergedDraft.primaryCategory || onboardingDraft?.businessCategory || ""}
                id="primaryCategory"
                label="Primary category"
                options={businessCategories}
                placeholder="Select category"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <FieldInput
                defaultValue={mergedDraft.hsCode}
                id="hsCode"
                label="Primary HS code"
                placeholder="2836.30"
              />
              <FieldInput
                defaultValue={mergedDraft.publicContact}
                id="publicContact"
                label="Public contact email or phone"
                placeholder="exports@company.com"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-[1fr_0.45fr_1fr]">
              <FieldInput
                defaultValue={mergedDraft.minimumOrderQuantity}
                id="minimumOrderQuantity"
                label="Minimum order quantity"
                placeholder="500"
              />
              <FieldSelect
                defaultValue={mergedDraft.moqUnit || ""}
                id="moqUnit"
                label="Unit"
                options={units}
                placeholder="Select"
              />
              <FieldInput
                defaultValue={mergedDraft.leadTimeDays}
                id="leadTimeDays"
                label="Standard lead time (days)"
                placeholder="21"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <FieldSelect
                defaultValue={mergedDraft.incoterm || ""}
                id="incoterm"
                label="Primary Incoterm"
                options={incoterms}
                placeholder="Select Incoterm"
              />
              <FieldSelect
                defaultValue={mergedDraft.paymentTerm || ""}
                id="paymentTerm"
                label="Primary payment term"
                options={paymentTerms}
                placeholder="Select payment term"
              />
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-sm leading-6 text-cloud/72">
              This creates a launch-grade supplier draft. The next implementation pass can add
              document upload, admin review state, and richer verification rules on top of the same
              stored supplier record.
            </div>

            <button className="w-full rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
              Save Supplier Draft
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

function BuyerProfilePlaceholder({
  businessCategory,
  contact,
  organizationName,
  requestedRole
}: {
  businessCategory?: string;
  contact?: string;
  organizationName: string;
  requestedRole: PlatformRole;
}) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <section className="panel rounded-[2rem] p-8 md:p-10">
        <span className="eyebrow">Buyer Onboarding</span>
        <h1 className="mt-5 font-display text-4xl uppercase leading-tight text-white">
          Buyer profile scaffolding is next in the sprint sequence.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-cloud/72">
          Your account is active for <strong>{organizationName}</strong>. The next implementation
          slice will wire buyer sourcing preferences, order bands, and ProductPedia personalization
          into this flow, while the marketplace is already live for browsing.
        </p>
        <div className="mt-8 grid gap-4 rounded-[1.8rem] border border-white/10 bg-white/5 p-6 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Role</p>
            <p className="mt-2 text-lg text-white">{roleLabel(requestedRole)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Business category</p>
            <p className="mt-2 text-lg text-white">{businessCategory || "General sourcing"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Contact</p>
            <p className="mt-2 text-lg text-white">{contact || "Contact will be added next"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Next build slice</p>
            <p className="mt-2 text-lg text-white">Buyer preferences and RFQ workspace</p>
          </div>
        </div>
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

function FieldInput({
  defaultValue,
  id,
  label,
  placeholder
}: {
  defaultValue?: string;
  id: string;
  label: string;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id}>{label}</label>
      <input defaultValue={defaultValue} id={id} name={id} placeholder={placeholder} required />
    </div>
  );
}

function FieldSelect({
  defaultValue,
  id,
  label,
  options,
  placeholder
}: {
  defaultValue: string;
  id: string;
  label: string;
  options: readonly string[];
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id}>{label}</label>
      <select defaultValue={defaultValue} id={id} name={id} required>
        <option disabled value="">
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
