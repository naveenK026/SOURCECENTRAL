# SourceCentral Epics And Tickets

Source inputs:

- `/Users/naveenkumar/Downloads/SourceCentral_PRD.pdf`
- `/Users/naveenkumar/Desktop/codexsourcecentral/docs/sourcecentral-prd-step-by-step.md`

This document turns the PRD into an execution-ready backlog for an early-stage product team. It intentionally separates launch-critical work from follow-on depth.

## Planning Principles

- Protect the core loop first: discover -> evaluate -> RFQ -> respond.
- Keep ProductPedia launch scope narrow and credible.
- Build trust systems early, but do not overload supplier onboarding.
- Treat heavy visual polish as progressive enhancement.
- Keep P1 and P2 out of the launch path unless they unlock the core loop.

## Epics

### `SC-EPIC-0` Foundation And Platform Setup

Goal: create the technical base needed for all product surfaces.

### `SC-EPIC-1` Acquisition Surface

Goal: launch the public-facing story and conversion paths.

### `SC-EPIC-2` Auth And Role Onboarding

Goal: let buyers and suppliers create accounts, verify identity, and enter the correct flow.

### `SC-EPIC-3` Supplier Trust Profile

Goal: capture the minimum supplier data needed for trust, searchability, and marketplace participation.

### `SC-EPIC-4` Marketplace Core Loop

Goal: let buyers discover listings and submit RFQs to suppliers.

### `SC-EPIC-5` ProductPedia V1

Goal: turn product or HS-code searches into a credible intelligence brief with a marketplace handoff.

### `SC-EPIC-6` Ops And Follow-On Surfaces

Goal: add dashboards, messaging, moderation, and content operations after the core loop is stable.

## Tickets By Epic

### `SC-EPIC-0` Foundation And Platform Setup

- `SC-TASK-0.1` Bootstrap the app shell with Next.js App Router, Tailwind, shared layout, and environment config.
- `SC-TASK-0.2` Set up PostgreSQL, Prisma, base migrations, and local seed strategy.
- `SC-TASK-0.3` Set up auth foundation with NextAuth-compatible user and session models.
- `SC-TASK-0.4` Add file storage integration for logos, certifications, RFQ attachments, and product media.
- `SC-TASK-0.5` Add analytics, error tracking hooks, and basic audit logging primitives.
- `SC-TASK-0.6` Define shared enums and value objects for role, verification state, RFQ status, Incoterms, payment terms, and units.

### `SC-EPIC-1` Acquisition Surface

- `SC-TASK-1.1` Build the landing page shell with hero, trust bar, problem, solution, and CTA sections.
- `SC-TASK-1.2` Add responsive motion and static fallbacks for lower-power devices.
- `SC-TASK-1.3` Implement homepage SEO metadata, structured data, and Open Graph output.
- `SC-TASK-1.4` Wire CTA routing for `/register?role=buyer` and `/register?role=supplier`.
- `SC-TASK-1.5` Build the blog index route and article template shell.

### `SC-EPIC-2` Auth And Role Onboarding

- `SC-TASK-2.1` Build role selection for buyer, manufacturer or exporter, and distributor or agent.
- `SC-TASK-2.2` Implement email and password registration with validation and hashed password storage.
- `SC-TASK-2.3` Implement Google OAuth with post-auth role completion flow.
- `SC-TASK-2.4` Implement email OTP verification with resend, expiry, and verification state tracking.
- `SC-TASK-2.5` Implement login, forgot-password flow, rate limiting, and role-based redirects.
- `SC-TASK-2.6` Build the onboarding wizard for buyer and supplier context capture.

### `SC-EPIC-3` Supplier Trust Profile

- `SC-TASK-3.1` Create common organization and profile fields for public identity and contact info.
- `SC-TASK-3.2` Build the minimum supplier business-details form for year established, team size, turnover range, export experience, GST, and IEC state.
- `SC-TASK-3.3` Build the minimum supplier capability form for categories, HS codes, plant location, MOQ, lead time, incoterms, and payment terms.
- `SC-TASK-3.4` Implement certification upload flow with expiry metadata and verification state.
- `SC-TASK-3.5` Implement GST and IEC validation hooks with fallback states for unavailable or failed checks.
- `SC-TASK-3.6` Implement profile completeness scoring and launch-tier badge states.

### `SC-EPIC-4` Marketplace Core Loop

- `SC-TASK-4.1` Build marketplace browse with global search, category filters, sort, and product or supplier toggle.
- `SC-TASK-4.2` Build product cards and supplier cards using trust signals and normalized commercial fields.
- `SC-TASK-4.3` Build the product detail page with gallery, structured specs, supplier summary, and CTA actions.
- `SC-TASK-4.4` Build supplier-side product listing creation with guided steps for basic info, pricing, specs, logistics, and availability.
- `SC-TASK-4.5` Build RFQ submission with auth gate, file attachments, and supplier notification.
- `SC-TASK-4.6` Normalize units, currencies, lead-time display, and Incoterms so listing and quote comparisons remain usable.

### `SC-EPIC-5` ProductPedia V1

- `SC-TASK-5.1` Build ProductPedia search with HS-code lookup, natural-language input, and autocomplete.
- `SC-TASK-5.2` Implement query parsing and input-type detection for HS code, chemical name, product name, and trade term.
- `SC-TASK-5.3` Build the first results dashboard with product identity, AI summary, market size, top exporters, top importers, and India context.
- `SC-TASK-5.4` Build the India supplier intelligence section with matched verified suppliers and marketplace CTA handoff.
- `SC-TASK-5.5` Implement report caching, freshness timestamps, and stale-data handling.
- `SC-TASK-5.6` Gate advanced actions like full supplier links and report download behind auth.

### `SC-EPIC-6` Ops And Follow-On Surfaces

- `SC-TASK-6.1` Build buyer dashboard basics for RFQ status, shortlist, and ProductPedia history.
- `SC-TASK-6.2` Build supplier dashboard basics for listing management, RFQ inbox, and profile completion progress.
- `SC-TASK-6.3` Build thread-based messaging with attachments and translation-ready data shape.
- `SC-TASK-6.4` Build internal admin for supplier review, verification queue, and listing moderation.
- `SC-TASK-6.5` Add the first lightweight CMS path for blog and comparison-page publishing.
- `SC-TASK-6.6` Add quote comparison, ProductPedia export, and deeper intelligence sections as post-launch work.

## Launch-Critical Acceptance Criteria

- A new buyer can land on the homepage, understand the value proposition, register, verify email, and enter the product without support.
- A new supplier can register, complete a minimum viable profile, upload at least one certification or trust document, and reach a reviewable state.
- An approved supplier can create a searchable product listing tied to a valid category and HS code.
- A buyer can browse listings, view a product page, and submit an RFQ successfully.
- The system stores enough normalized commercial data to compare MOQ, lead time, price range, and Incoterms clearly.
- ProductPedia can answer at least one supported search path with a credible summary and supplier handoff.
- Missing or stale data is visible to the user instead of being silently treated as fact.
- Admin users can review suppliers and moderate listings without direct engineering help.

## Suggested Delivery Order

1. `SC-EPIC-0`
2. `SC-EPIC-2`
3. `SC-EPIC-3`
4. `SC-EPIC-4`
5. `SC-EPIC-5`
6. `SC-EPIC-1`
7. `SC-EPIC-6`

Notes:

- The public landing page can be designed in parallel, but the platform foundation, auth, and supplier trust model are the real dependencies for a working product.
- ProductPedia should not outrun supplier data quality, because its best value is the bridge from intelligence to action.
- Dashboards, messaging, and richer admin tooling should follow the first functioning transaction loop.

## What Not To Pull Into MVP

- Trusted-tier audit depth.
- Billing and transaction ledgers.
- Deep ERP or CRM integrations.
- Full multilingual product localization.
- Reviews and ratings.
- Auto-followup campaigns.
- Full landed-cost intelligence depth if pricing and tariff data are not reliable yet.
