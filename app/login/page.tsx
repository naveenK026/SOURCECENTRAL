import { startLogin } from "@/app/login/actions";
import { platformRoles, roleLabel } from "@/lib/domain/enums";

type LoginPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  const activeRole = typeof searchParams?.role === "string" ? searchParams.role : "buyer";
  const hasError = typeof searchParams?.error === "string";

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <section className="panel rounded-[2rem] p-8 md:p-10">
        <span className="eyebrow">Login</span>
        <h1 className="mt-5 font-display text-4xl uppercase leading-tight text-white">
          Sign in to the live SourceCentral workspace.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-cloud/72">
          Accounts, organizations, and product workflows now persist through Prisma-backed
          storage. This login is still lightweight, but it is no longer a disconnected preview.
        </p>

        <form action={startLogin} className="mt-10 space-y-6">
          {hasError ? (
            <div className="rounded-3xl border border-red-400/20 bg-red-500/10 p-4 text-sm leading-6 text-cloud/82">
              No matching account was found for that email, role, and password combination.
            </div>
          ) : null}

          <div className="space-y-2">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" placeholder="buyer@company.com" required type="email" />
          </div>

          <div className="space-y-2">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              minLength={8}
              placeholder="Use the password from registration"
              required
              type="password"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="role">Role</label>
            <select defaultValue={activeRole} id="role" name="role">
              {platformRoles.map((role) => (
                <option key={role} value={role}>
                  {roleLabel(role)}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-sm leading-6 text-cloud/72">
            Buyers are sent back to the public home surface. Suppliers and distributors are sent
            into the trust-profile path.
          </div>

          <button className="w-full rounded-full bg-mint px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink">
            Login
          </button>
        </form>
      </section>
    </div>
  );
}
