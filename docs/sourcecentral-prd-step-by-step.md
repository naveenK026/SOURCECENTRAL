# SourceCentral PRD Step-by-Step Breakdown

Source reviewed: `/Users/naveenkumar/Downloads/SourceCentral_PRD.pdf`

## What This Product Is

SourceCentral is positioned as an intelligence-led India sourcing platform, not just a listing marketplace. The strongest idea in the PRD is the combination of three things in one place: verified supplier discovery, trade/tariff intelligence, and transaction workflow.

In practice, the PRD describes eight connected surfaces:

- Landing page and brand story.
- Authentication and role-based onboarding.
- Supplier and buyer profiles.
- Blog, SEO pages, and competitor comparison pages.
- B2B marketplace.
- ProductPedia intelligence engine.
- Dashboards and messaging.
- Admin and operations tooling.

## Core Product Thesis

- Buyers need one place to discover Indian suppliers, compare trust signals, understand tariffs and trade context, and move into RFQs quickly.
- Suppliers need a simpler way to become discoverable, present credibility, and respond to demand without middlemen.
- ProductPedia is the main wedge and the most differentiated feature. It makes the product feel like a sourcing intelligence system instead of a plain directory.
- Trust is not a nice-to-have in this PRD. Verification, profile completeness, certifications, response speed, and trade signals are core to the promise.

## MVP Boundary

The PRD is ambitious, so the only safe way to build it is to enforce a hard launch boundary.

### P0: Must Exist At Launch

- Public landing page with clear buyer and supplier CTA paths.
- Role-based registration and login with Google OAuth and email OTP.
- Lightweight onboarding wizard after signup.
- Supplier profile completion flow with the minimum trust fields needed for marketplace visibility.
- Marketplace browse, search, filters, product detail page, and supplier-side product listing flow.
- RFQ submission flow.
- ProductPedia search plus a narrow first results experience.
- Blog index, blog post template, and a small launch set of SEO posts.

### P1: Should Follow Soon After Launch

- Verification badge system beyond the most basic state.
- Buyer and supplier dashboards.
- Quote comparison interface.
- Messaging and auto-translation.
- ProductPedia tariff intelligence, price intelligence, landed cost calculator, and PDF export.
- Admin panel for verification, moderation, and CMS.

### P2: Should Not Block Early Execution

- Trusted tier with third-party audit depth.
- ERP or CRM integrations.
- Automated follow-ups.
- Billing, subscriptions, and transaction fees.
- Richer personalization, reviews, and advanced intelligence polish.

## Product Breakdown By Surface

### 1. Landing Page

- Purpose: brand, trust, and conversion.
- Risk: the PRD asks for a premium animated experience, but performance budgets are strict.
- Recommendation: ship the story and conversion flow first; treat heavy WebGL polish as progressive enhancement, not as launch-critical behavior.

### 2. Authentication And Onboarding

- Three roles exist in the PRD: buyer, manufacturer/exporter, distributor/agent.
- Buyer and supplier are well-defined. Distributor is much thinner and could become scope drag.
- Recommendation: keep the data model role-based, but treat distributor as a light variant of supplier or defer its full workflow until later.

### 3. Profiles And Verification

- Supplier profiles are the backbone of trust scoring, marketplace ranking, and ProductPedia supplier matches.
- The PRD asks for a very rich supplier profile, but not all fields are equally important on day one.
- Recommendation: define a minimum viable verified profile before building the full wizard. Without that, completion rates will likely suffer.

### 4. Blog And SEO

- This is not filler in the PRD. It is an acquisition engine.
- The launch content plan is large and useful, but content production can easily steal attention from core product work.
- Recommendation: start with a tighter launch set focused on highest-intent topics like sourcing from India, supplier verification, HS codes, India vs China, and landed cost.

### 5. Marketplace

- This is the main transaction surface.
- Core loop: discover product or supplier -> inspect trust and specs -> send RFQ -> compare responses.
- Critical dependency: units, MOQ, lead time, price range, Incoterms, and certifications must be normalized well enough to compare across suppliers.

### 6. ProductPedia

- This is the strongest differentiator in the PRD and probably the main reason buyers would try the platform.
- It is also the riskiest part technically because it depends on external data, freshness, caching, and synthesis quality.
- Recommendation: launch ProductPedia as a focused intelligence brief, not the full terminal-style experience at once.

### 7. Dashboards And Messaging

- These are important for retention and workflow management, but the roadmap already marks them as follow-on surfaces.
- Recommendation: do not let dashboard polish delay the first complete buyer-to-supplier transaction loop.

### 8. Admin And Operations

- The PRD implies a human-in-the-loop operating model from day one.
- Verification, moderation, data refresh, and content publishing all require ops tooling.
- Recommendation: start with a narrow internal admin for supplier review and listing moderation before building a broad admin suite.

## Recommended Build Order

1. Freeze the launch scope. Define exactly which routes, roles, and P0 behaviors are real for the first release, and explicitly push everything else to P1 or P2.

2. Define the domain model before UI work spreads. The core entities are users, organizations, supplier profiles, buyer profiles, product listings, certifications, RFQs, quotes, ProductPedia search sessions, and verification states.

3. Build auth and role onboarding first. Registration, login, OAuth, email OTP, and role-aware redirects unlock every downstream surface.

4. Build the supplier profile foundation next. The marketplace and ProductPedia both depend on trusted supplier data, so this work has to land early.

5. Build supplier product listing creation. Without listings, the marketplace is visually empty and ProductPedia cannot connect intelligence to action.

6. Build marketplace browse and product detail pages. This creates the first buyer discovery loop and surfaces trust data in a usable way.

7. Build the RFQ flow and the simplest quote handling path. This is the first real transaction loop and the clearest proof that the product works.

8. Build ProductPedia v1 with a narrow output contract. Start with search, product identity, market summary, trade flow view, and matched Indian suppliers.

9. Add the minimum internal admin tools needed to approve suppliers and manage listings. This de-risks trust without waiting for a full admin product.

10. Add dashboards, quote comparison, and messaging after the core loop is stable. These features improve retention and operational clarity once the first transactions are happening.

11. Expand ProductPedia depth only after the data pipeline is trustworthy. Tariffs, pricing, landed cost, and downloadable reports are valuable, but they multiply data-quality risk.

12. Add content scale, monetization, and deeper integrations once there is evidence of liquidity on both sides of the marketplace.

## ProductPedia V1 Recommendation

ProductPedia deserves its own stricter scope because it is both the key differentiator and the highest-risk feature.

- Accept natural-language product search and HS code lookup.
- Return one normalized result page with product identity, a short AI-generated summary, global trade size, top exporters/importers, India export context, and matched verified suppliers.
- Gate advanced actions behind auth.
- Cache by HS code for a fixed window.
- Leave tariff depth, price benchmarks, landed cost calculator, PDF export, and country-specific compliance depth for the next phase unless the data quality is truly ready.

## Minimum Supplier Verification Recommendation

If we try to operationalize every trust signal immediately, onboarding will slow down.

- Launch with three clear states: email verified, business info submitted, manually reviewed.
- Treat GST and IEC validation as strong signals when available, but define fallback behavior for failures or unavailable systems.
- Make profile completeness transparent with a checklist.
- Keep Trusted tier out of the launch-critical path.

## Biggest Risks In The PRD

- Scope risk: the PRD combines a premium brand site, a trust-heavy B2B marketplace, a data product, and an ops system.
- Data risk: ProductPedia depends on external trade, tariff, and pricing sources that need refresh rules and ownership.
- Onboarding risk: supplier profiles are rich, but a long wizard will hurt completion if the minimum viable subset is not defined.
- Performance risk: the landing page asks for heavy visual motion while also targeting strong mobile performance.
- Product identity risk: the PRD says "not a marketplace first," but much of the roadmap is still marketplace workflow. That tension needs active prioritization.
- Role risk: distributor or agent is present in positioning but not deeply specified in the actual flows.

## Questions Worth Resolving Before Implementation

- What is the exact minimum field set required for a supplier to be searchable?
- What happens when GST or IEC verification is unavailable or fails temporarily?
- Which ProductPedia sections are backed by reliable launch-ready data, and which are aspirational?
- Is distributor a first-class launch role or a later extension of supplier workflows?
- How many launch blog posts are truly required to support SEO without slowing product delivery?
- Which verification actions are automated versus manually reviewed by the ops team?

## Suggested Immediate Next Moves

- Turn this PRD into epics and tickets using the build order above.
- Define the database schema and entity ownership before building polished UI.
- Write a strict P0 ProductPedia contract so engineering and design are building the same thing.
- Define the minimum supplier profile and verification path in one page.
- Decide now whether distributor stays in MVP scope.

## Bottom Line

This PRD is strong on ambition and market narrative. The best version of execution is not to build every page exactly as written in parallel. It is to protect the core loop:

Buyer discovers a trusted Indian supplier, understands enough trade context to feel confident, sends an RFQ, and gets a credible response.

If that loop works, the rest of the system compounds. If that loop does not work, the surrounding polish will not save the product.
