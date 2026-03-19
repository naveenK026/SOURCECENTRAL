# SourceCentral

SourceCentral is an intelligence-led B2B sourcing platform for India-focused supplier discovery, trade intelligence, and RFQ workflows.

## Current State

This repository now includes:

- A Next.js App Router foundation.
- A bold public landing page shell.
- Role-aware register and login screens.
- A cookie-backed Sprint 1 onboarding flow for supplier profile completion.
- An MVP-first Prisma schema covering auth, organizations, supplier trust, marketplace, RFQs, ProductPedia, and messaging.

The current onboarding flow is intentionally lightweight and cookie-backed so the product path is runnable before database wiring is finished. The next implementation step is to connect these flows to Prisma and a real auth/session layer.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Run the app:

```bash
npm run dev
```

## Immediate Next Build Slice

- Replace cookie-backed onboarding storage with Prisma persistence.
- Add real email OTP issuing and verification.
- Implement listing creation and marketplace browse.
- Add admin review for supplier approval.
