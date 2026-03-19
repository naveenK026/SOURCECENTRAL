# SourceCentral Schema Plan

Source inputs:

- `/Users/naveenkumar/Downloads/SourceCentral_PRD.pdf`
- `/Users/naveenkumar/Desktop/codexsourcecentral/docs/sourcecentral-prd-step-by-step.md`

This is an MVP-first schema plan for a Postgres plus Prisma style stack. It favors explicit workflow states and defers heavy monetization or analytics models until the core sourcing loop is proven.

## Modeling Principles

- Model organizations separately from users.
- Keep verification and moderation as explicit workflow objects, not booleans.
- Normalize commercial fields early: unit, currency, lead time, Incoterms, payment terms.
- Let ProductPedia store both normalized query state and generated report snapshots.
- Prefer additive models that can grow into multi-user organizations and richer admin controls.

## Core Entities

### Identity And Access

- `User`
- `Organization`
- `UserOrganizationRole`
- `Session`
- `VerificationToken`
- `PasswordResetToken`

### Buyer And Supplier Profiles

- `BuyerProfile`
- `SupplierProfile`
- `SupplierBusinessDetail`
- `SupplierCapability`
- `SupplierCertification`
- `SupplierDocument`
- `VerificationCase`

### Marketplace

- `ProductCategory`
- `HsCode`
- `ProductListing`
- `ProductListingAsset`
- `ProductSpec`
- `Rfq`
- `RfqAttachment`
- `Quote`
- `QuoteLineItem`
- `ShortlistItem`

### ProductPedia

- `ProductPediaQuery`
- `ProductPediaReport`
- `ProductPediaReportSection`
- `SupplierMatch`
- `TradeDataSnapshot`
- `TariffSnapshot`

### Communication And Operations

- `MessageThread`
- `Message`
- `AdminAuditLog`
- `ContentPost`
- `ContentCategory`

## Key Relationships

- One `Organization` can have many `Users`, and one `User` can belong to many organizations through `UserOrganizationRole`.
- One `Organization` can have a `BuyerProfile`, a `SupplierProfile`, or both if the business model later needs mixed behavior.
- One `SupplierProfile` owns many `SupplierCapabilities`, `SupplierCertifications`, `SupplierDocuments`, `ProductListings`, and `VerificationCases`.
- One `ProductListing` belongs to one supplier organization and one primary category. It may also reference one primary HS code plus optional alternate HS codes later.
- One `BuyerProfile` owns many `Rfq` records, `ShortlistItem` records, and `ProductPediaQuery` records.
- One `Rfq` can receive many `Quote` records and can spawn one or more `MessageThread` records.
- One `ProductPediaQuery` can have many `ProductPediaReport` snapshots, but only one active cached report per normalized query window.
- One `ProductPediaReport` can contain many `ProductPediaReportSection` records and many `SupplierMatch` records.
- One `VerificationCase` belongs to one organization and one verification type such as GST, IEC, document review, or audit review.

## Suggested MVP Table Shapes

### `User`

- `id`
- `email`
- `passwordHash`
- `oauthProvider`
- `oauthProviderUserId`
- `fullName`
- `status`
- `preferredLanguage`
- `countryCode`
- `lastLoginAt`
- `createdAt`
- `updatedAt`

### `Organization`

- `id`
- `type`
- `legalName`
- `displayName`
- `countryCode`
- `city`
- `stateRegion`
- `websiteUrl`
- `contactEmail`
- `contactPhone`
- `publicBio`
- `logoAssetUrl`
- `createdAt`
- `updatedAt`

### `UserOrganizationRole`

- `id`
- `userId`
- `organizationId`
- `role`
- `isPrimary`
- `createdAt`

### `BuyerProfile`

- `id`
- `organizationId`
- `categoriesOfInterest`
- `typicalOrderValueRange`
- `sourcingFrequency`
- `currentSourcingCountries`
- `erpSystem`
- `preferredCommunicationLanguage`
- `createdAt`
- `updatedAt`

### `SupplierProfile`

- `id`
- `organizationId`
- `verificationTier`
- `profileCompletenessScore`
- `responseRate`
- `averageResponseHours`
- `trustScore`
- `isSearchable`
- `isApproved`
- `createdAt`
- `updatedAt`

### `SupplierBusinessDetail`

- `id`
- `supplierProfileId`
- `yearEstablished`
- `employeeRange`
- `turnoverRangeInr`
- `exportExperience`
- `exportExperienceYears`
- `gstNumber`
- `gstStatus`
- `iecNumber`
- `iecStatus`
- `msmeNumber`
- `createdAt`
- `updatedAt`

### `SupplierCapability`

- `id`
- `supplierProfileId`
- `primaryCategories`
- `hsCodes`
- `plantLocationSummary`
- `maxProductionCapacity`
- `maxProductionUnit`
- `normalProductionCapacity`
- `normalProductionUnit`
- `minimumOrderQuantity`
- `moqUnit`
- `standardLeadTimeDays`
- `incotermsOffered`
- `paymentTermsAccepted`
- `exportMarkets`
- `createdAt`
- `updatedAt`

### `SupplierCertification`

- `id`
- `supplierProfileId`
- `certificationType`
- `issuingAuthority`
- `documentAssetUrl`
- `issueDate`
- `expiryDate`
- `verificationStatus`
- `createdAt`
- `updatedAt`

### `ProductCategory`

- `id`
- `name`
- `slug`
- `parentId`
- `sortOrder`

### `HsCode`

- `id`
- `code`
- `description`
- `chapter`
- `isActive`

### `ProductListing`

- `id`
- `organizationId`
- `primaryCategoryId`
- `primaryHsCodeId`
- `title`
- `description`
- `priceMin`
- `priceMax`
- `priceCurrency`
- `priceUnit`
- `moq`
- `moqUnit`
- `leadTimeDays`
- `incoterms`
- `paymentTerms`
- `availabilityStatus`
- `monthlyCapacity`
- `monthlyCapacityUnit`
- `portsOfShipment`
- `exportMarkets`
- `status`
- `publishedAt`
- `createdAt`
- `updatedAt`

### `ProductListingAsset`

- `id`
- `productListingId`
- `assetType`
- `assetUrl`
- `sortOrder`
- `altText`
- `createdAt`

### `ProductSpec`

- `id`
- `productListingId`
- `key`
- `value`
- `sortOrder`

### `Rfq`

- `id`
- `buyerOrganizationId`
- `productListingId`
- `productNameSnapshot`
- `quantity`
- `quantityUnit`
- `targetPrice`
- `targetPriceCurrency`
- `deliveryDate`
- `destinationPort`
- `incotermsPreference`
- `certificationRequirements`
- `notes`
- `status`
- `createdAt`
- `updatedAt`

### `Quote`

- `id`
- `rfqId`
- `supplierOrganizationId`
- `status`
- `notes`
- `validUntil`
- `createdAt`
- `updatedAt`

### `QuoteLineItem`

- `id`
- `quoteId`
- `price`
- `currency`
- `priceUnit`
- `minimumOrderQuantity`
- `moqUnit`
- `leadTimeDays`
- `incoterms`
- `paymentTerms`
- `createdAt`

### `ProductPediaQuery`

- `id`
- `userId`
- `rawQuery`
- `normalizedQuery`
- `parsedQueryType`
- `resolvedHsCodeId`
- `cacheKey`
- `status`
- `createdAt`

### `ProductPediaReport`

- `id`
- `productPediaQueryId`
- `reportVersion`
- `confidenceLabel`
- `confidenceScore`
- `summary`
- `marketSizeUsd`
- `topExporterCountries`
- `topImporterCountries`
- `indiaContext`
- `generatedAt`
- `freshUntil`

### `ProductPediaReportSection`

- `id`
- `productPediaReportId`
- `sectionKey`
- `sectionPayload`
- `sourceLabel`
- `sourceTimestamp`
- `createdAt`

### `SupplierMatch`

- `id`
- `productPediaReportId`
- `supplierOrganizationId`
- `matchScore`
- `matchReasonSummary`
- `createdAt`

### `VerificationCase`

- `id`
- `organizationId`
- `caseType`
- `status`
- `submittedAt`
- `reviewedByUserId`
- `reviewedAt`
- `reviewNotes`
- `evidencePayload`
- `createdAt`
- `updatedAt`

### `MessageThread`

- `id`
- `rfqId`
- `buyerOrganizationId`
- `supplierOrganizationId`
- `subject`
- `translationEnabled`
- `createdAt`
- `updatedAt`

### `Message`

- `id`
- `threadId`
- `senderUserId`
- `originalBody`
- `translatedBody`
- `originalLanguage`
- `translatedLanguage`
- `deliveredAt`
- `readAt`
- `createdAt`

### `AdminAuditLog`

- `id`
- `actorUserId`
- `actionType`
- `entityType`
- `entityId`
- `metadata`
- `createdAt`

## Enums Worth Defining Early

- `UserStatus`
- `OrganizationType`
- `OrganizationRole`
- `VerificationTier`
- `VerificationCaseType`
- `VerificationCaseStatus`
- `ListingStatus`
- `RfqStatus`
- `QuoteStatus`
- `AvailabilityStatus`
- `QueryType`
- `AssetType`
- `CurrencyCode`
- `UnitOfMeasure`
- `Incoterm`

## MVP Field Subsets To Enforce

### Searchable Supplier Minimum

- Organization legal and display name.
- Supplier profile created.
- At least one primary category.
- At least one HS code.
- MOQ and lead time.
- One public contact method.
- One verification state on record.

### Publishable Product Listing Minimum

- Title.
- Category.
- HS code.
- Description.
- MOQ.
- Lead time.
- Price range or price-on-request state.
- At least one image.

### ProductPedia V1 Minimum

- Normalized query.
- Resolved HS code where possible.
- Generated summary.
- Market size snapshot.
- Top exporter and importer sets.
- India supplier matches.
- Freshness timestamp.

## Data To Defer

- Full trusted-tier scoring and third-party audit models.
- Billing, subscription, payout, and ledger tables.
- Reviews and ratings.
- Deep blog revision history and editorial workflows.
- ERP sync entities beyond a simple buyer-profile field.
- Full landed-cost engine inputs if freight and duty data are still unstable.
- Multi-language content localization tables.
- Advanced personalization and recommendation history tables.

## High-Risk Data Areas

- GST and DGFT verification reliability and fallback handling.
- HS-code ambiguity for natural-language product searches.
- Tariff data versioning and source disagreement.
- Unit normalization for pricing, MOQ, and capacity.
- Translation accuracy in RFQ and quote-related messages.
- File upload security, expiry tracking, and access control.
- ProductPedia cache invalidation and freshness ownership.

## Implementation Notes

- Store arrays as join tables later if they become query-heavy. For MVP, some multi-select fields can start as Postgres arrays or JSON where appropriate.
- Keep ProductPedia sections modular so the report can grow without rewriting the whole schema.
- Store both snapshot data and source timestamps for intelligence outputs.
- Avoid using single booleans for approval or verification where a staged status is more honest and auditable.
