# SourceCentral Sprint 1 Plan

Assumption: Sprint 1 is a two-week sprint for a small founding team building the first functional slice.

Source inputs:

- `/Users/naveenkumar/Downloads/SourceCentral_PRD.pdf`
- `/Users/naveenkumar/Desktop/codexsourcecentral/docs/sourcecentral-prd-step-by-step.md`
- `/Users/naveenkumar/Desktop/codexsourcecentral/docs/sourcecentral-epics-and-tickets.md`
- `/Users/naveenkumar/Desktop/codexsourcecentral/docs/sourcecentral-schema-plan.md`

## Sprint Goal

Stand up the platform foundation and deliver the first usable account-creation and supplier-profile path so the product has a real backbone before marketplace and ProductPedia UI work expands.

## Why This Sprint Comes First

- Everything else depends on users, organizations, roles, and verification state.
- Marketplace quality depends on supplier profile quality.
- ProductPedia is most valuable when it can route users into real supplier data.
- Landing page polish without a working product path would create false progress.

## Sprint Scope

### In Scope

- App foundation and repo setup.
- Database schema for core identity, organization, supplier, listing, RFQ, and ProductPedia entities.
- Auth scaffolding with role selection and registration flow.
- Email OTP verification scaffolding.
- Basic login and password-reset path.
- Minimum supplier profile wizard.
- Shared enums and normalization rules for units, currencies, Incoterms, and verification states.
- Lightweight landing-page shell with working CTA routing.

### Out Of Scope

- Full marketplace browse experience.
- Product detail pages.
- RFQ submission UI.
- ProductPedia dashboard UI.
- Messaging.
- Dashboards.
- Full admin panel.
- 3D landing-page polish.

## Sprint Deliverables

### Product Deliverables

- A visitor can open the homepage and reach the right registration path.
- A buyer or supplier can create an account and verify email.
- A supplier can complete the minimum trust profile and reach a reviewable state.

### Engineering Deliverables

- Base schema and migrations are in place.
- Auth and role models are stable enough for downstream features.
- Upload and verification-state patterns are defined once instead of ad hoc.
- Shared field normalization is ready for listing and RFQ work in Sprint 2.

## Selected Tickets

### Must Finish

- `SC-TASK-0.1`
- `SC-TASK-0.2`
- `SC-TASK-0.3`
- `SC-TASK-0.6`
- `SC-TASK-1.1`
- `SC-TASK-1.4`
- `SC-TASK-2.1`
- `SC-TASK-2.2`
- `SC-TASK-2.4`
- `SC-TASK-2.5`
- `SC-TASK-3.1`
- `SC-TASK-3.2`
- `SC-TASK-3.3`
- `SC-TASK-3.6`

### Nice To Finish If Capacity Holds

- `SC-TASK-0.4`
- `SC-TASK-1.3`
- `SC-TASK-2.3`
- `SC-TASK-2.6`
- `SC-TASK-3.4`
- `SC-TASK-3.5`

## Suggested Team Split

### Workstream A: Platform Foundation

- App shell.
- Prisma schema and first migrations.
- Shared enums and value normalization.
- Storage integration skeleton.

### Workstream B: Auth And Onboarding

- Role selection.
- Registration and login.
- Email OTP flow.
- Password reset.
- Redirect logic.

### Workstream C: Supplier Trust Path

- Organization and supplier-profile forms.
- Minimum supplier capability capture.
- Completeness scoring.
- Reviewable verification state.

### Workstream D: Public Shell

- Homepage shell.
- CTA routing.
- Base metadata and analytics wiring.

## Dependency Order

1. Finalize schema and enums.
2. Wire auth models and session behavior.
3. Build registration flow and role capture.
4. Build minimum supplier profile path.
5. Hook the homepage CTA flow into the real registration routes.

Notes:

- Do not build marketplace UI before the minimum searchable supplier shape is settled.
- Do not over-design verification logic in Sprint 1. Use explicit states and leave trusted-tier depth for later.

## Exit Criteria

- Core migrations run cleanly.
- The app supports buyer and supplier account creation.
- Email verification state is persisted and enforced.
- Role-aware redirect behavior works after login.
- Supplier minimum profile data persists correctly and computes a completeness score.
- A supplier record can be flagged as ready for review.
- Homepage CTA flows hit working routes rather than placeholders.

## Risks To Watch During The Sprint

- Spending too much time on landing-page visuals instead of auth and data modeling.
- Letting supplier onboarding grow into the full PRD instead of the minimum viable subset.
- Encoding verification as simple booleans too early.
- Skipping normalization rules for units and commercial terms.

## What Sprint 2 Should Pick Up Next

- Product listing creation.
- Marketplace browse and card UI.
- Search and filter plumbing.
- RFQ flow.
- Admin review surface for supplier approval.

## Suggested Daily Rhythm

### Day 1-2

- Lock schema decisions.
- Scaffold app and migrations.
- Define enums and shared field contracts.

### Day 3-5

- Build role selection, registration, login, and OTP flow.
- Stand up homepage shell and working CTA routing.

### Day 6-8

- Build supplier minimum profile forms and persistence.
- Add completeness scoring and reviewable verification state.

### Day 9-10

- Stabilize edge cases.
- Verify end-to-end account flow.
- Prep Sprint 2 backlog with marketplace-ready contracts.
