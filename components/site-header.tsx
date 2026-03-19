import Link from "next/link";

import { getPreviewSession } from "@/lib/session";

export function SiteHeader() {
  const session = getPreviewSession();

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link className="font-display text-xl uppercase tracking-[0.25em] text-cloud" href="/">
          SourceCentral
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-cloud/80 md:flex">
          <Link href="/marketplace">Marketplace</Link>
          <Link href="/productpedia">ProductPedia</Link>
          {session ? <Link href="/dashboard">Dashboard</Link> : null}
          <Link href="/admin">Admin</Link>
          <a href="#platform">Platform</a>
          <a href="#sequence">Build Order</a>
          <a href="#sprint">Sprint 1</a>
          {session?.role !== "buyer" ? <Link href="/marketplace/list-product">List Product</Link> : null}
        </nav>
        <div className="flex items-center gap-3">
          {session ? (
            <div className="hidden rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.14em] text-cloud/70 lg:block">
              {session.organizationName}
            </div>
          ) : null}
          <Link className="rounded-full border border-white/15 px-4 py-2 text-sm text-cloud" href="/login">
            Login
          </Link>
          <Link
            className="rounded-full bg-mint px-4 py-2 text-sm font-semibold text-ink transition hover:scale-[1.02]"
            href={session?.role === "buyer" ? "/marketplace" : "/register?role=buyer"}
          >
            {session?.role === "buyer" ? "Open Marketplace" : "Start Sourcing"}
          </Link>
        </div>
      </div>
    </header>
  );
}
