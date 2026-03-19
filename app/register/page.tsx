import Link from "next/link";

import {
  businessCategories,
  platformRoles,
  resolveRole,
  roleLabel
} from "@/lib/domain/enums";
import { startRegistration } from "@/app/register/actions";

type RegisterPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  const preselectedRole = resolveRole(
    typeof searchParams?.role === "string" ? searchParams.role : undefined
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="panel rounded-[2rem] p-8">
          <span className="eyebrow">Role-Aware Registration</span>
          <h1 className="mt-5 font-display text-4xl uppercase leading-tight text-white">
            Start with the role that matches your side of the market.
          </h1>
          <p className="mt-4 text-base leading-7 text-cloud/72">
            The first build uses this screen to capture the account identity and business context
            we need before deeper supplier or buyer onboarding begins.
          </p>
          <div className="mt-8 grid gap-4">
            {platformRoles.map((role) => {
              const active = role === preselectedRole;

              return (
                <Link
                  className={`rounded-[1.5rem] border p-5 transition ${
                    active
                      ? "border-mint/50 bg-mint/10 text-white"
                      : "border-white/10 bg-white/5 text-cloud/76"
                  }`}
                  href={`/register?role=${role}`}
                  key={role}
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-mint/80">Role</p>
                  <p className="mt-2 text-xl font-semibold">{roleLabel(role)}</p>
                  <p className="mt-2 text-sm leading-6">
                    {role === "buyer"
                      ? "Find Indian suppliers faster with verified context and intelligence."
                      : role === "supplier"
                        ? "Get discovered directly by global buyers with stronger trust signals."
                        : "Support multiple sourcing relationships using one structured workflow."}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="panel rounded-[2rem] p-8">
          <div className="mb-8">
            <span className="eyebrow">Step 1</span>
            <h2 className="mt-5 font-display text-3xl uppercase text-white">
              Account and company details
            </h2>
            <p className="mt-3 text-sm leading-6 text-cloud/70">
              Registration now writes the account and organization into the live database while the
              onboarding draft still uses a cookie for step-to-step continuity.
            </p>
          </div>
          <form action={startRegistration} className="space-y-6">
            <input name="role" type="hidden" value={preselectedRole} />

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="fullName">Full name</label>
                <input id="fullName" name="fullName" placeholder="Naveen Kumar" required />
              </div>
              <div className="space-y-2">
                <label htmlFor="legalName">Business / company name</label>
                <input id="legalName" name="legalName" placeholder="SourceCentral Technologies" required />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" placeholder="founder@sourcecentral.ai" required type="email" />
              </div>
              <div className="space-y-2">
                <label htmlFor="country">Country</label>
                <input id="country" name="country" placeholder="India" required />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="businessCategory">Business category</label>
                <select defaultValue="" id="businessCategory" name="businessCategory" required>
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
              <div className="space-y-2">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  minLength={8}
                  placeholder="Use 8+ characters"
                  required
                  type="password"
                />
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-sm leading-6 text-cloud/72">
              Email OTP is still ahead of us, but the core registration path now persists into
              Supabase-backed Prisma storage before sending the user into onboarding.
            </div>

            <button className="w-full rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
              Continue To Onboarding
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
