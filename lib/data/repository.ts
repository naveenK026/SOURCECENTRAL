import { randomUUID } from "crypto";

import {
  AvailabilityStatus,
  CurrencyCode,
  Incoterm,
  ListingStatus,
  OrganizationRole,
  OrganizationType,
  Prisma,
  QueryType,
  QuoteStatus,
  RfqStatus,
  UnitOfMeasure,
  UserStatus,
  VerificationTier
} from "@prisma/client";

import { demoMarketplaceListings } from "@/lib/data/demo-marketplace";
import {
  seededTradeIntelligence,
  type DemoTariffSnapshotSeed,
  type DemoTradeIntelligenceSeed
} from "@/lib/data/demo-trade-intelligence";
import {
  parseTariffCsv,
  parseTradeCsv,
  type ParsedTariffCsvRow,
  type ParsedTradeCsvRow
} from "@/lib/data/intelligence-csv";
import { readPreviewStore, writePreviewStore } from "@/lib/data/preview-store";
import type {
  AdminIntelligenceHistoryItem,
  AdminIntelligenceSnapshot,
  AdminListingReviewItem,
  AdminReviewSnapshot,
  AdminSupplierReviewItem,
  AppSession,
  CreateQuoteInput,
  CreateListingInput,
  CreateRfqInput,
  DashboardData,
  MarketplaceListingDetail,
  MarketplaceListingSummary,
  ProductPediaFreshnessState,
  ProductPediaIntelligenceMode,
  ProductPediaRecentSearch,
  ProductPediaReportView,
  ProductPediaSearchType,
  ProductPediaSourceNote,
  ProductPediaSupplierMatch,
  QuoteSnapshot,
  RegisterAccountInput,
  RfqSnapshot,
  SavedProductPediaBriefSummary,
  SavedShortlistListingSummary,
  SupplierProfileSnapshot
} from "@/lib/data/types";
import { resolveRole, type PlatformRole } from "@/lib/domain/enums";
import { computeSupplierCompleteness, verificationStage, type SupplierProfileDraft } from "@/lib/domain/profile";
import { getPrismaClient } from "@/lib/prisma";
import { hashPreviewPassword, verifyPreviewPassword } from "@/lib/security";

function toOrganizationType(role: PlatformRole): OrganizationType {
  switch (role) {
    case "buyer":
      return OrganizationType.BUYER;
    case "supplier":
      return OrganizationType.SUPPLIER;
    case "distributor":
      return OrganizationType.DISTRIBUTOR;
    default:
      return OrganizationType.BUYER;
  }
}

function fromOrganizationType(type: OrganizationType | string): PlatformRole {
  if (type === OrganizationType.SUPPLIER || type === "SUPPLIER") {
    return "supplier";
  }

  if (type === OrganizationType.DISTRIBUTOR || type === "DISTRIBUTOR") {
    return "distributor";
  }

  return "buyer";
}

function toVerificationTier(score: number): VerificationTier {
  if (score >= 80) {
    return VerificationTier.VERIFIED;
  }

  if (score >= 40) {
    return VerificationTier.BASIC;
  }

  return VerificationTier.UNVERIFIED;
}

function toVerificationTierLabel(value: string): string {
  switch (value) {
    case "VERIFIED":
      return "Verified";
    case "TRUSTED":
      return "Trusted";
    case "BASIC":
      return "Basic";
    default:
      return "Unverified";
  }
}

function formatPriceLabel(priceMin?: number, priceMax?: number, currency?: string, unit?: string): string {
  if (priceMin && priceMax) {
    return `${currency || "USD"} ${priceMin} - ${priceMax} / ${unit || "UNIT"}`;
  }

  if (priceMin) {
    return `${currency || "USD"} ${priceMin}+ / ${unit || "UNIT"}`;
  }

  return "Price on request";
}

function formatMoqLabel(value?: string | number | null, unit?: string | null): string {
  if (!value) {
    return "MOQ on request";
  }

  return `MOQ ${value} ${unit || "UNIT"}`;
}

function formatLeadTimeLabel(days?: string | number | null): string {
  if (!days) {
    return "Lead time on request";
  }

  return `Lead time ${days} days`;
}

function formatQuantityLabel(value?: string | number | null, unit?: string | null): string {
  if (!value) {
    return "Quantity on request";
  }

  return `${value} ${unit || "UNIT"}`;
}

function formatDateLabel(value?: string | Date | null): string | undefined {
  if (!value) {
    return undefined;
  }

  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

type PersistenceResult<T> =
  | {
      source: "prisma";
      value: T;
    }
  | {
      source: "preview";
    };

async function withPrismaFallback<T>(
  operation: (client: NonNullable<ReturnType<typeof getPrismaClient>>) => Promise<T>
): Promise<PersistenceResult<T>> {
  const prisma = getPrismaClient();

  if (!prisma) {
    return {
      source: "preview"
    } as const;
  }

  return {
    source: "prisma",
    value: await operation(prisma)
  } as const;
}

function buildSession(params: {
  userId: string;
  organizationId: string;
  email: string;
  role: PlatformRole;
  organizationName: string;
  fullName: string;
  storageMode: AppSession["storageMode"];
}): AppSession {
  return {
    userId: params.userId,
    organizationId: params.organizationId,
    email: params.email,
    role: params.role,
    organizationName: params.organizationName,
    fullName: params.fullName,
    storageMode: params.storageMode
  };
}

function buildQuoteSnapshot(params: {
  id: string;
  supplierOrganizationId: string;
  supplierName: string;
  price?: number | null;
  currency?: string | null;
  priceUnit?: string | null;
  moq?: string | number | null;
  moqUnit?: string | null;
  leadTimeDays?: string | number | null;
  incoterm?: string | null;
  paymentTerm?: string | null;
  notes?: string | null;
  createdAt: string | Date;
}): QuoteSnapshot {
  return {
    id: params.id,
    supplierOrganizationId: params.supplierOrganizationId,
    supplierName: params.supplierName,
    priceLabel: formatPriceLabel(
      typeof params.price === "number" ? params.price : undefined,
      undefined,
      params.currency || undefined,
      params.priceUnit || undefined
    ),
    moqLabel: formatMoqLabel(params.moq ?? undefined, params.moqUnit || undefined),
    leadTimeLabel: formatLeadTimeLabel(params.leadTimeDays ?? undefined),
    incoterm: params.incoterm || undefined,
    paymentTerm: params.paymentTerm || undefined,
    notes: params.notes || undefined,
    createdAtLabel: formatDateLabel(params.createdAt) || "Recently quoted"
  };
}

function buildRfqSnapshot(params: {
  id: string;
  buyerOrganizationId: string;
  buyerOrganizationName: string;
  supplierOrganizationId: string;
  supplierName: string;
  productListingId?: string | null;
  productTitle: string;
  quantity?: string | number | null;
  quantityUnit?: string | null;
  targetPrice?: number | null;
  targetPriceCurrency?: string | null;
  destinationPort?: string | null;
  deliveryDate?: string | Date | null;
  status: string;
  notes?: string | null;
  certificationRequirements: string[];
  createdAt: string | Date;
  quotes: QuoteSnapshot[];
}): RfqSnapshot {
  return {
    id: params.id,
    buyerOrganizationId: params.buyerOrganizationId,
    buyerOrganizationName: params.buyerOrganizationName,
    supplierOrganizationId: params.supplierOrganizationId,
    supplierName: params.supplierName,
    productListingId: params.productListingId || undefined,
    productTitle: params.productTitle,
    quantityLabel: formatQuantityLabel(params.quantity, params.quantityUnit),
    targetPriceLabel:
      typeof params.targetPrice === "number"
        ? formatPriceLabel(params.targetPrice, undefined, params.targetPriceCurrency || undefined)
        : undefined,
    destinationPort: params.destinationPort || undefined,
    deliveryDateLabel: formatDateLabel(params.deliveryDate),
    status: params.status,
    notes: params.notes || undefined,
    certificationRequirements: params.certificationRequirements,
    createdAtLabel: formatDateLabel(params.createdAt) || "Recently submitted",
    quotes: params.quotes
  };
}

type TradeSnapshotPayload = {
  aliases: string[];
  searchType: ProductPediaSearchType;
  productName: string;
  hsCode: string;
  chemicalFormula?: string;
  casNumber?: string;
  summary: string;
  marketSizeLabel: string;
  marketSizeUsd: number;
  growthLabel: string;
  topExporterCountry: string;
  indiaExportRank: string;
  confidenceLabel: string;
  confidenceScore: number;
  useCases: string[];
  topExporters: Array<{ country: string; value: string; share: string }>;
  topImporters: Array<{ country: string; value: string; share: string }>;
  indiaHighlights: string[];
  regulatoryFlags: string[];
  pricingHighlights: string[];
  relatedQueries: string[];
  freshnessDays: number;
  sourceLabel: string;
};

type TariffSnapshotPayload = {
  summary: string;
  dutyLabel: string;
  landedCostNotes: string[];
  documentationNotes: string[];
};

type StoredTradeIntelligenceSnapshot = {
  trade: {
    snapshotMonth: Date;
    payload: TradeSnapshotPayload;
  };
  tariffs: Array<{
    destination: string;
    effectiveDate: Date;
    sourceLabel: string;
    payload: TariffSnapshotPayload;
  }>;
};

type IntelligenceImportSummary = {
  tradeRows: number;
  tariffRows: number;
  uniqueHsCodes: string[];
  fileNames: string[];
};

type BuyerProductPediaSaveState = {
  isSaved: boolean;
  savedAtLabel?: string;
  shortlistedListingIds: Set<string>;
};

function seedToTradePayload(seed: DemoTradeIntelligenceSeed): TradeSnapshotPayload {
  return {
    aliases: seed.aliases,
    searchType: seed.searchType,
    productName: seed.productName,
    hsCode: seed.hsCode,
    chemicalFormula: seed.chemicalFormula,
    casNumber: seed.casNumber,
    summary: seed.summary,
    marketSizeLabel: seed.marketSizeLabel,
    marketSizeUsd: seed.marketSizeUsd,
    growthLabel: seed.growthLabel,
    topExporterCountry: seed.topExporterCountry,
    indiaExportRank: seed.indiaExportRank,
    confidenceLabel: seed.confidenceLabel,
    confidenceScore: seed.confidenceScore,
    useCases: seed.useCases,
    topExporters: seed.topExporters,
    topImporters: seed.topImporters,
    indiaHighlights: seed.indiaHighlights,
    regulatoryFlags: seed.regulatoryFlags,
    pricingHighlights: seed.pricingHighlights,
    relatedQueries: seed.relatedQueries,
    freshnessDays: seed.freshnessDays,
    sourceLabel: seed.sourceLabel
  };
}

function seedTariffToPayload(seed: DemoTariffSnapshotSeed): TariffSnapshotPayload {
  return {
    summary: seed.summary,
    dutyLabel: seed.dutyLabel,
    landedCostNotes: seed.landedCostNotes,
    documentationNotes: seed.documentationNotes
  };
}

function resolveSeededTradeQuery(query: string): DemoTradeIntelligenceSeed | null {
  const normalizedQuery = normalizeProductPediaQuery(query);

  return (
    seededTradeIntelligence.find(
      (entry) =>
        normalizeHsCode(entry.hsCode) === normalizeHsCode(normalizedQuery) ||
        entry.aliases.some((alias) => alias.includes(normalizedQuery) || normalizedQuery.includes(alias))
    ) || null
  );
}

function buildSeededAdminIntelligenceSnapshot(): AdminIntelligenceSnapshot {
  const latestTradeMonth = seededTradeIntelligence
    .map((entry) => new Date(entry.snapshotMonth))
    .sort((left, right) => right.getTime() - left.getTime())[0];
  const latestTariffDate = seededTradeIntelligence
    .flatMap((entry) => entry.tariffSnapshots.map((tariff) => new Date(tariff.effectiveDate)))
    .sort((left, right) => right.getTime() - left.getTime())[0];

  return {
    tradeSnapshotCount: seededTradeIntelligence.length,
    tariffSnapshotCount: seededTradeIntelligence.reduce(
      (count, entry) => count + entry.tariffSnapshots.length,
      0
    ),
    productCoverageCount: seededTradeIntelligence.length,
    latestTradeRefreshLabel: latestTradeMonth
      ? formatDateLabel(latestTradeMonth) || "Curated seed pack"
      : "Curated seed pack",
    latestTariffRefreshLabel: latestTariffDate
      ? formatDateLabel(latestTariffDate) || "Curated seed pack"
      : "Curated seed pack",
    trackedHsCodes: seededTradeIntelligence.map((entry) => entry.hsCode)
      .slice(0, 8),
    runCount: 1,
    history: [
      {
        id: "seeded-intelligence-pack",
        triggerTypeLabel: "Seeded refresh",
        sourceLabel: "SourceCentral launch intelligence pack",
        status: "COMPLETED",
        notes: "Curated seed pack used when a live database is not configured.",
        fileNames: ["demo-trade-intelligence.ts"],
        trackedHsCodes: seededTradeIntelligence.map((entry) => entry.hsCode),
        tradeSnapshotCount: seededTradeIntelligence.length,
        tariffSnapshotCount: seededTradeIntelligence.reduce(
          (count, entry) => count + entry.tariffSnapshots.length,
          0
        ),
        uniqueHsCodeCount: seededTradeIntelligence.length,
        createdAtLabel: latestTradeMonth
          ? formatDateLabel(latestTradeMonth) || "Curated seed pack"
          : "Curated seed pack"
      }
    ]
  };
}

function toIntelligenceRunTriggerLabel(triggerType: string): string {
  switch (triggerType) {
    case "seed_refresh":
      return "Seeded refresh";
    case "csv_import":
      return "CSV import";
    default:
      return "Manual intelligence update";
  }
}

function buildIntelligenceHistoryItem(params: {
  id: string;
  triggerType: string;
  sourceLabel: string;
  status: string;
  notes?: string | null;
  fileNames: string[];
  trackedHsCodes: string[];
  tradeSnapshotCount: number;
  tariffSnapshotCount: number;
  uniqueHsCodeCount: number;
  createdAt: string | Date;
}): AdminIntelligenceHistoryItem {
  return {
    id: params.id,
    triggerTypeLabel: toIntelligenceRunTriggerLabel(params.triggerType),
    sourceLabel: params.sourceLabel,
    status: params.status,
    notes: params.notes || undefined,
    fileNames: params.fileNames,
    trackedHsCodes: params.trackedHsCodes,
    tradeSnapshotCount: params.tradeSnapshotCount,
    tariffSnapshotCount: params.tariffSnapshotCount,
    uniqueHsCodeCount: params.uniqueHsCodeCount,
    createdAtLabel: formatDateLabel(params.createdAt) || "Recently updated"
  };
}

function buildTariffHighlightsFromSnapshots(
  tariffs: StoredTradeIntelligenceSnapshot["tariffs"]
): string[] {
  if (tariffs.length === 0) {
    return ["Tariff coverage is still being built for this HS code."];
  }

  return tariffs.slice(0, 4).flatMap((tariff) => [
    `${tariff.destination}: ${tariff.payload.summary}`,
    `${tariff.destination}: ${tariff.payload.dutyLabel}`
  ]);
}

type PrismaLikeClient = NonNullable<ReturnType<typeof getPrismaClient>> | Prisma.TransactionClient;

async function upsertTradeSnapshotRows(
  client: PrismaLikeClient,
  rows: ParsedTradeCsvRow[],
  refreshRunId?: string
): Promise<void> {
  for (const row of rows) {
    await client.tradeDataSnapshot.upsert({
      where: {
        hsCode_sourceLabel_snapshotMonth: {
          hsCode: row.hsCode,
          sourceLabel: row.sourceLabel,
          snapshotMonth: row.snapshotMonth
        }
      },
      update: {
        payload: row.payload as any,
        refreshRunId: refreshRunId || null
      },
      create: {
        hsCode: row.hsCode,
        sourceLabel: row.sourceLabel,
        snapshotMonth: row.snapshotMonth,
        payload: row.payload as any,
        refreshRunId: refreshRunId || null
      }
    });
  }
}

async function upsertTariffSnapshotRows(
  client: PrismaLikeClient,
  rows: ParsedTariffCsvRow[],
  refreshRunId?: string
): Promise<void> {
  for (const row of rows) {
    await client.tariffSnapshot.upsert({
      where: {
        hsCode_destination_sourceLabel_effectiveDate: {
          hsCode: row.hsCode,
          destination: row.destination,
          sourceLabel: row.sourceLabel,
          effectiveDate: row.effectiveDate
        }
      },
      update: {
        payload: row.payload as any,
        refreshRunId: refreshRunId || null
      },
      create: {
        hsCode: row.hsCode,
        destination: row.destination,
        sourceLabel: row.sourceLabel,
        effectiveDate: row.effectiveDate,
        payload: row.payload as any,
        refreshRunId: refreshRunId || null
      }
    });
  }
}

async function buildAdminIntelligenceSnapshotFromPrisma(
  client: PrismaLikeClient
): Promise<AdminIntelligenceSnapshot> {
  const [tradeSnapshots, tariffSnapshots, runCount, history] = await Promise.all([
    client.tradeDataSnapshot.findMany({
      orderBy: {
        snapshotMonth: "desc"
      },
      select: {
        hsCode: true,
        snapshotMonth: true
      }
    }),
    client.tariffSnapshot.findMany({
      orderBy: {
        effectiveDate: "desc"
      },
      select: {
        effectiveDate: true
      }
    }),
    client.intelligenceRefreshRun.count(),
    client.intelligenceRefreshRun.findMany({
      orderBy: {
        createdAt: "desc"
      },
      take: 6,
      select: {
        id: true,
        triggerType: true,
        sourceLabel: true,
        status: true,
        notes: true,
        fileNames: true,
        trackedHsCodes: true,
        tradeSnapshotCount: true,
        tariffSnapshotCount: true,
        uniqueHsCodeCount: true,
        createdAt: true
      }
    })
  ]);

  return {
    tradeSnapshotCount: tradeSnapshots.length,
    tariffSnapshotCount: tariffSnapshots.length,
    productCoverageCount: new Set(tradeSnapshots.map((entry) => entry.hsCode)).size,
    latestTradeRefreshLabel: tradeSnapshots[0]
      ? formatDateLabel(tradeSnapshots[0].snapshotMonth) || "Recently refreshed"
      : "No snapshot yet",
    latestTariffRefreshLabel: tariffSnapshots[0]
      ? formatDateLabel(tariffSnapshots[0].effectiveDate) || "Recently refreshed"
      : "No tariff snapshot yet",
    trackedHsCodes: Array.from(new Set(tradeSnapshots.map((entry) => entry.hsCode))).slice(0, 8),
    runCount,
    history: history.map((entry) =>
      buildIntelligenceHistoryItem({
        id: entry.id,
        triggerType: entry.triggerType,
        sourceLabel: entry.sourceLabel,
        status: entry.status,
        notes: entry.notes,
        fileNames: entry.fileNames,
        trackedHsCodes: entry.trackedHsCodes,
        tradeSnapshotCount: entry.tradeSnapshotCount,
        tariffSnapshotCount: entry.tariffSnapshotCount,
        uniqueHsCodeCount: entry.uniqueHsCodeCount,
        createdAt: entry.createdAt
      })
    )
  };
}

async function getBuyerProfileIdForSession(
  client: PrismaLikeClient,
  session?: AppSession | null
): Promise<string | undefined> {
  if (!session || session.role !== "buyer") {
    return undefined;
  }

  return (
    await client.buyerProfile.findUnique({
      where: {
        organizationId: session.organizationId
      },
      select: {
        id: true
      }
    })
  )?.id;
}

async function getBuyerProductPediaSaveState(
  session: AppSession | null | undefined,
  params: {
    normalizedQuery: string;
    supplierMatches: ProductPediaSupplierMatch[];
  }
): Promise<BuyerProductPediaSaveState> {
  if (!session || session.role !== "buyer") {
    return {
      isSaved: false,
      shortlistedListingIds: new Set<string>()
    };
  }

  const prismaState = await withPrismaFallback(async (prisma) => {
    const buyerProfileId = await getBuyerProfileIdForSession(prisma, session);

    if (!buyerProfileId) {
      return {
        isSaved: false,
        shortlistedListingIds: new Set<string>()
      };
    }

    const [savedBrief, shortlisted] = await Promise.all([
      prisma.savedProductPediaBrief.findUnique({
        where: {
          buyerProfileId_normalizedQuerySnapshot: {
            buyerProfileId,
            normalizedQuerySnapshot: params.normalizedQuery
          }
        },
        select: {
          createdAt: true
        }
      }),
      prisma.savedShortlistListing.findMany({
        where: {
          buyerProfileId,
          listingIdSnapshot: {
            in: params.supplierMatches.map((match) => match.listingId)
          }
        },
        select: {
          listingIdSnapshot: true
        }
      })
    ]);

    return {
      isSaved: Boolean(savedBrief),
      savedAtLabel: savedBrief?.createdAt
        ? formatDateLabel(savedBrief.createdAt) || "Saved"
        : undefined,
      shortlistedListingIds: new Set(shortlisted.map((entry) => entry.listingIdSnapshot))
    };
  });

  if (prismaState.source === "prisma") {
    return prismaState.value;
  }

  const store = await readPreviewStore();
  const savedBrief = store.savedProductPediaBriefs.find(
    (entry) =>
      entry.buyerOrganizationId === session.organizationId &&
      entry.normalizedQuerySnapshot === params.normalizedQuery
  );
  const shortlistedListingIds = new Set(
    store.savedShortlistListings
      .filter(
        (entry) =>
          entry.buyerOrganizationId === session.organizationId &&
          params.supplierMatches.some((match) => match.listingId === entry.listingIdSnapshot)
      )
      .map((entry) => entry.listingIdSnapshot)
  );

  return {
    isSaved: Boolean(savedBrief),
    savedAtLabel: savedBrief ? formatDateLabel(savedBrief.createdAt) || "Saved" : undefined,
    shortlistedListingIds
  };
}

async function refreshTradeIntelligenceSnapshotsInPrisma(
  forceHsCodes?: string[]
): Promise<AdminIntelligenceSnapshot> {
  const prisma = getPrismaClient();

  if (!prisma) {
    return buildSeededAdminIntelligenceSnapshot();
  }

  const selectedSeeds = forceHsCodes?.length
    ? seededTradeIntelligence.filter((entry) => forceHsCodes.includes(entry.hsCode))
    : seededTradeIntelligence;

  const tradeRows: ParsedTradeCsvRow[] = selectedSeeds.map((seed) => ({
    hsCode: seed.hsCode,
    sourceLabel: seed.sourceLabel,
    snapshotMonth: new Date(seed.snapshotMonth),
    payload: seedToTradePayload(seed)
  }));
  const tariffRows: ParsedTariffCsvRow[] = selectedSeeds.flatMap((seed) =>
    seed.tariffSnapshots.map((tariffSeed) => ({
      hsCode: seed.hsCode,
      destination: tariffSeed.destination,
      sourceLabel: tariffSeed.sourceLabel,
      effectiveDate: new Date(tariffSeed.effectiveDate),
      payload: seedTariffToPayload(tariffSeed)
    }))
  );
  const trackedHsCodes = Array.from(new Set(selectedSeeds.map((entry) => entry.hsCode)));

  await prisma.$transaction(async (tx) => {
    const run = await tx.intelligenceRefreshRun.create({
      data: {
        triggerType: "seed_refresh",
        sourceLabel: forceHsCodes?.length
          ? "SourceCentral seeded intelligence refresh (targeted)"
          : "SourceCentral seeded intelligence refresh",
        status: "COMPLETED",
        notes: forceHsCodes?.length
          ? `Targeted refresh for ${trackedHsCodes.join(", ")}`
          : "Refreshed the curated launch intelligence pack.",
        fileNames: ["demo-trade-intelligence.ts"],
        trackedHsCodes,
        tradeSnapshotCount: tradeRows.length,
        tariffSnapshotCount: tariffRows.length,
        uniqueHsCodeCount: trackedHsCodes.length
      }
    });

    await upsertTradeSnapshotRows(tx, tradeRows, run.id);
    await upsertTariffSnapshotRows(tx, tariffRows, run.id);
  });

  return buildAdminIntelligenceSnapshotFromPrisma(prisma);
}

async function ensureTradeIntelligenceCoverage(hsCode?: string): Promise<void> {
  if (!hsCode) {
    return;
  }

  const prisma = getPrismaClient();

  if (!prisma) {
    return;
  }

  const existingSnapshot = await prisma.tradeDataSnapshot.findFirst({
    where: {
      hsCode
    }
  });

  if (existingSnapshot) {
    return;
  }

  await refreshTradeIntelligenceSnapshotsInPrisma([hsCode]);
}

async function getStoredTradeIntelligenceSnapshot(
  hsCode?: string
): Promise<StoredTradeIntelligenceSnapshot | null> {
  if (!hsCode || hsCode === "Unresolved") {
    return null;
  }

  const prisma = getPrismaClient();

  if (!prisma) {
    return null;
  }

  const tradeSnapshot = await prisma.tradeDataSnapshot.findFirst({
    where: {
      hsCode
    },
    orderBy: [{ snapshotMonth: "desc" }, { createdAt: "desc" }]
  });

  if (!tradeSnapshot) {
    return null;
  }

  const tariffs = await prisma.tariffSnapshot.findMany({
    where: {
      hsCode
    },
    orderBy: [{ effectiveDate: "desc" }, { createdAt: "desc" }]
  });

  return {
    trade: {
      snapshotMonth: tradeSnapshot.snapshotMonth,
      payload: tradeSnapshot.payload as TradeSnapshotPayload
    },
    tariffs: tariffs.map((tariff) => ({
      destination: tariff.destination,
      effectiveDate: tariff.effectiveDate,
      sourceLabel: tariff.sourceLabel,
      payload: tariff.payload as TariffSnapshotPayload
    }))
  };
}

export async function registerAccount(input: RegisterAccountInput): Promise<AppSession> {
  const email = input.email.toLowerCase();
  const passwordHash = hashPreviewPassword(input.password);

  const prismaSession = await withPrismaFallback(async (prisma) => {
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        fullName: input.fullName,
        passwordHash,
        countryCode: input.country,
        status: UserStatus.ACTIVE
      },
      create: {
        email,
        fullName: input.fullName,
        passwordHash,
        countryCode: input.country,
        status: UserStatus.ACTIVE
      }
    });

    const existingRole = await prisma.userOrganizationRole.findFirst({
      where: {
        userId: user.id,
        organization: {
          type: toOrganizationType(input.role)
        }
      },
      include: {
        organization: true
      }
    });

    const organization =
      existingRole?.organization ||
      (await prisma.organization.create({
        data: {
          type: toOrganizationType(input.role),
          legalName: input.legalName,
          displayName: input.legalName,
          countryCode: input.country,
          contactEmail: email,
          buyerProfile:
            input.role === "buyer"
              ? {
                  create: {
                    categoriesOfInterest: [input.businessCategory],
                    currentSourcingCountries: []
                  }
                }
              : undefined,
          supplierProfile:
            input.role !== "buyer"
              ? {
                  create: {
                    verificationTier: VerificationTier.UNVERIFIED
                  }
                }
              : undefined
        }
      }));

    if (!existingRole) {
      await prisma.userOrganizationRole.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: OrganizationRole.OWNER,
          isPrimary: true
        }
      });
    }

    return buildSession({
      userId: user.id,
      organizationId: organization.id,
      email,
      role: input.role,
      organizationName: organization.displayName,
      fullName: user.fullName,
      storageMode: "prisma"
    });
  });

  if (prismaSession.source === "prisma") {
    return prismaSession.value;
  }

  const store = await readPreviewStore();
  let user = store.users.find((entry) => entry.email === email);

  if (!user) {
    const organizationId = randomUUID();
    const userId = randomUUID();
    const now = new Date().toISOString();

    store.organizations.push({
      id: organizationId,
      legalName: input.legalName,
      displayName: input.legalName,
      type: input.role.toUpperCase(),
      countryCode: input.country,
      businessCategory: input.businessCategory,
      contactEmail: email,
      createdAt: now,
      updatedAt: now
    });

    user = {
      id: userId,
      email,
      passwordHash,
      fullName: input.fullName,
      role: input.role,
      organizationId,
      status: "ACTIVE",
      country: input.country,
      createdAt: now,
      updatedAt: now
    };

    store.users.push(user);

    if (input.role === "buyer") {
      store.buyerProfiles.push({
        organizationId,
        categoriesOfInterest: [input.businessCategory],
        createdAt: now,
        updatedAt: now
      });
    } else {
      store.supplierProfiles.push({
        id: randomUUID(),
        organizationId,
        verificationTier: "UNVERIFIED",
        profileCompletenessScore: 0,
        searchable: false,
        approved: false,
        updatedAt: now
      });
    }
  } else {
    user.passwordHash = passwordHash;
    user.fullName = input.fullName;
    user.updatedAt = new Date().toISOString();
  }

  await writePreviewStore(store);

  const organization = store.organizations.find((entry) => entry.id === user.organizationId);

  return buildSession({
    userId: user.id,
    organizationId: user.organizationId,
    email: user.email,
    role: resolveRole(user.role),
    organizationName: organization?.displayName || input.legalName,
    fullName: user.fullName,
    storageMode: "file"
  });
}

export async function authenticateAccount(input: {
  email: string;
  password: string;
  role: PlatformRole;
}): Promise<AppSession | null> {
  const email = input.email.toLowerCase();

  const prismaSession = await withPrismaFallback(async (prisma) => {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        organizationRoles: {
          include: {
            organization: true
          }
        }
      }
    });

    if (!user || !verifyPreviewPassword(input.password, user.passwordHash)) {
      return null;
    }

    const orgRole = user.organizationRoles.find(
      (entry) => fromOrganizationType(entry.organization.type) === input.role
    );

    if (!orgRole) {
      return null;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date()
      }
    });

    return buildSession({
      userId: user.id,
      organizationId: orgRole.organizationId,
      email: user.email,
      role: input.role,
      organizationName: orgRole.organization.displayName,
      fullName: user.fullName,
      storageMode: "prisma"
    });
  });

  if (prismaSession.source === "prisma") {
    return prismaSession.value;
  }

  const store = await readPreviewStore();
  const user = store.users.find((entry) => entry.email === email && resolveRole(entry.role) === input.role);

  if (!user || !verifyPreviewPassword(input.password, user.passwordHash)) {
    return null;
  }

  const organization = store.organizations.find((entry) => entry.id === user.organizationId);

  return buildSession({
    userId: user.id,
    organizationId: user.organizationId,
    email: user.email,
    role: input.role,
    organizationName: organization?.displayName || "SourceCentral Organization",
    fullName: user.fullName,
    storageMode: "file"
  });
}

export async function getSupplierProfileSnapshot(
  session: AppSession
): Promise<SupplierProfileSnapshot | null> {
  if (session.role === "buyer") {
    return null;
  }

  const prismaSnapshot = await withPrismaFallback(async (prisma) => {
    const organization = await prisma.organization.findUnique({
      where: { id: session.organizationId },
      include: {
        supplierProfile: {
          include: {
            businessDetail: true,
            capabilities: true
          }
        }
      }
    });

    const supplierProfile = organization?.supplierProfile;
    const businessDetail = supplierProfile?.businessDetail;
    const capability = supplierProfile?.capabilities[0];

    if (!organization || !supplierProfile) {
      return null;
    }

    const draft: SupplierProfileDraft = {
      yearEstablished: businessDetail?.yearEstablished?.toString(),
      employeeRange: businessDetail?.employeeRange || undefined,
      exportExperience:
        businessDetail?.exportExperience && businessDetail?.exportExperienceYears
          ? `${businessDetail.exportExperienceYears} years`
          : undefined,
      primaryCategory: capability?.primaryCategories[0],
      hsCode: capability?.hsCodes[0],
      minimumOrderQuantity: capability?.minimumOrderQuantity?.toString(),
      moqUnit: capability?.moqUnit || undefined,
      leadTimeDays: capability?.standardLeadTimeDays?.toString(),
      incoterm: capability?.incotermsOffered[0] || undefined,
      paymentTerm: capability?.paymentTermsAccepted[0],
      publicContact: organization.contactEmail || organization.contactPhone || undefined
    };

    return {
      organizationName: organization.displayName,
      role: session.role,
      businessCategory: capability?.primaryCategories[0],
      draft,
      completenessScore: supplierProfile.profileCompletenessScore,
      verificationStage: verificationStage(supplierProfile.profileCompletenessScore),
      searchable: supplierProfile.isSearchable
    } satisfies SupplierProfileSnapshot;
  });

  if (prismaSnapshot.source === "prisma") {
    return prismaSnapshot.value;
  }

  const store = await readPreviewStore();
  const organization = store.organizations.find((entry) => entry.id === session.organizationId);
  const supplierProfile = store.supplierProfiles.find((entry) => entry.organizationId === session.organizationId);
  const businessDetail = store.supplierBusinessDetails.find(
    (entry) => entry.organizationId === session.organizationId
  );
  const capability = store.supplierCapabilities.find((entry) => entry.organizationId === session.organizationId);

  if (!organization || !supplierProfile) {
    return null;
  }

  const draft: SupplierProfileDraft = {
    yearEstablished: businessDetail?.yearEstablished,
    employeeRange: businessDetail?.employeeRange,
    exportExperience: businessDetail?.exportExperience,
    primaryCategory: capability?.primaryCategory,
    hsCode: capability?.hsCode,
    minimumOrderQuantity: capability?.minimumOrderQuantity,
    moqUnit: capability?.moqUnit,
    leadTimeDays: capability?.leadTimeDays,
    incoterm: capability?.incoterm,
    paymentTerm: capability?.paymentTerm,
    publicContact: capability?.publicContact || organization.contactEmail || organization.contactPhone
  };

  return {
    organizationName: organization.displayName,
    role: session.role,
    businessCategory: organization.businessCategory,
    draft,
    completenessScore: supplierProfile.profileCompletenessScore,
    verificationStage: verificationStage(supplierProfile.profileCompletenessScore),
    searchable: supplierProfile.searchable
  };
}

export async function saveSupplierProfileForSession(
  session: AppSession,
  draft: SupplierProfileDraft,
  onboardingCategory?: string
): Promise<SupplierProfileSnapshot | null> {
  if (session.role === "buyer") {
    return null;
  }

  const completenessScore = computeSupplierCompleteness(draft);
  const searchable = completenessScore >= 60;

  const prismaSnapshot = await withPrismaFallback(async (prisma) => {
    const organization = await prisma.organization.update({
      where: { id: session.organizationId },
      data: {
        contactEmail: draft.publicContact?.includes("@") ? draft.publicContact : undefined,
        contactPhone: draft.publicContact?.includes("@") ? undefined : draft.publicContact
      },
      include: {
        supplierProfile: true
      }
    });

    const supplierProfile =
      organization.supplierProfile ||
      (await prisma.supplierProfile.create({
        data: {
          organizationId: organization.id
        }
      }));

    await prisma.supplierProfile.update({
      where: { id: supplierProfile.id },
      data: {
        profileCompletenessScore: completenessScore,
        verificationTier: toVerificationTier(completenessScore),
        isSearchable: searchable
      }
    });

    await prisma.supplierBusinessDetail.upsert({
      where: { supplierProfileId: supplierProfile.id },
      update: {
        yearEstablished: draft.yearEstablished ? Number(draft.yearEstablished) : null,
        employeeRange: draft.employeeRange || null,
        exportExperience: Boolean(draft.exportExperience),
        exportExperienceYears: draft.exportExperience
          ? Number.parseInt(draft.exportExperience, 10) || null
          : null
      },
      create: {
        supplierProfileId: supplierProfile.id,
        yearEstablished: draft.yearEstablished ? Number(draft.yearEstablished) : null,
        employeeRange: draft.employeeRange || null,
        exportExperience: Boolean(draft.exportExperience),
        exportExperienceYears: draft.exportExperience
          ? Number.parseInt(draft.exportExperience, 10) || null
          : null
      }
    });

    const capability = await prisma.supplierCapability.findFirst({
      where: { supplierProfileId: supplierProfile.id }
    });

    const capabilityData = {
      primaryCategories: [draft.primaryCategory || onboardingCategory || "General"],
      hsCodes: draft.hsCode ? [draft.hsCode] : [],
      minimumOrderQuantity: draft.minimumOrderQuantity ? Number(draft.minimumOrderQuantity) : null,
      moqUnit: draft.moqUnit ? (draft.moqUnit as any) : null,
      standardLeadTimeDays: draft.leadTimeDays ? Number(draft.leadTimeDays) : null,
      incotermsOffered: draft.incoterm ? [draft.incoterm as Incoterm] : [],
      paymentTermsAccepted: draft.paymentTerm ? [draft.paymentTerm] : []
    };

    if (capability) {
      await prisma.supplierCapability.update({
        where: { id: capability.id },
        data: capabilityData
      });
    } else {
      await prisma.supplierCapability.create({
        data: {
          supplierProfileId: supplierProfile.id,
          ...capabilityData
        }
      });
    }

    return {
      organizationName: organization.displayName,
      role: session.role,
      businessCategory: draft.primaryCategory || onboardingCategory,
      draft,
      completenessScore,
      verificationStage: verificationStage(completenessScore),
      searchable
    } satisfies SupplierProfileSnapshot;
  });

  if (prismaSnapshot.source === "prisma") {
    return prismaSnapshot.value;
  }

  const store = await readPreviewStore();
  const now = new Date().toISOString();
  const organization = store.organizations.find((entry) => entry.id === session.organizationId);

  if (!organization) {
    return null;
  }

  organization.contactEmail = draft.publicContact?.includes("@")
    ? draft.publicContact
    : organization.contactEmail;
  organization.contactPhone = draft.publicContact?.includes("@")
    ? organization.contactPhone
    : draft.publicContact || organization.contactPhone;
  organization.updatedAt = now;

  const supplierProfile =
    store.supplierProfiles.find((entry) => entry.organizationId === session.organizationId) ||
    (() => {
      const created = {
        id: randomUUID(),
        organizationId: session.organizationId,
        verificationTier: "UNVERIFIED",
        profileCompletenessScore: 0,
        searchable: false,
        approved: false,
        updatedAt: now
      };
      store.supplierProfiles.push(created);
      return created;
    })();

  supplierProfile.profileCompletenessScore = completenessScore;
  supplierProfile.verificationTier = toVerificationTier(completenessScore);
  supplierProfile.searchable = searchable;
  supplierProfile.updatedAt = now;

  const businessDetail =
    store.supplierBusinessDetails.find((entry) => entry.organizationId === session.organizationId) ||
    (() => {
      const created = {
        organizationId: session.organizationId,
        yearEstablished: undefined,
        employeeRange: undefined,
        exportExperience: undefined,
        updatedAt: now
      };
      store.supplierBusinessDetails.push(created);
      return created;
    })();

  businessDetail.yearEstablished = draft.yearEstablished;
  businessDetail.employeeRange = draft.employeeRange;
  businessDetail.exportExperience = draft.exportExperience;
  businessDetail.updatedAt = now;

  const capability =
    store.supplierCapabilities.find((entry) => entry.organizationId === session.organizationId) ||
    (() => {
      const created = {
        organizationId: session.organizationId,
        primaryCategory: undefined,
        hsCode: undefined,
        minimumOrderQuantity: undefined,
        moqUnit: undefined,
        leadTimeDays: undefined,
        incoterm: undefined,
        paymentTerm: undefined,
        publicContact: undefined,
        updatedAt: now
      };
      store.supplierCapabilities.push(created);
      return created;
    })();

  capability.primaryCategory = draft.primaryCategory || onboardingCategory;
  capability.hsCode = draft.hsCode;
  capability.minimumOrderQuantity = draft.minimumOrderQuantity;
  capability.moqUnit = draft.moqUnit;
  capability.leadTimeDays = draft.leadTimeDays;
  capability.incoterm = draft.incoterm;
  capability.paymentTerm = draft.paymentTerm;
  capability.publicContact = draft.publicContact;
  capability.updatedAt = now;

  await writePreviewStore(store);

  return {
    organizationName: organization.displayName,
    role: session.role,
    businessCategory: capability.primaryCategory,
    draft,
    completenessScore,
    verificationStage: verificationStage(completenessScore),
    searchable
  };
}

export async function createListingForSession(
  session: AppSession,
  input: CreateListingInput
): Promise<MarketplaceListingDetail | null> {
  if (session.role === "buyer") {
    return null;
  }

  const prismaListing = await withPrismaFallback(async (prisma) => {
    const category = await prisma.productCategory.upsert({
      where: { slug: slugify(input.category) },
      update: {
        name: input.category
      },
      create: {
        name: input.category,
        slug: slugify(input.category)
      }
    });

    const hsCode = await prisma.hsCode.upsert({
      where: { code: input.hsCode },
      update: {
        description: `${input.category} product`
      },
      create: {
        code: input.hsCode,
        description: `${input.category} product`
      }
    });

    const listing = await prisma.productListing.create({
      data: {
        organizationId: session.organizationId,
        primaryCategoryId: category.id,
        primaryHsCodeId: hsCode.id,
        title: input.title,
        description: input.description,
        priceMin: input.priceMin ? Number(input.priceMin) : null,
        priceMax: input.priceMax ? Number(input.priceMax) : null,
        priceCurrency: input.priceCurrency as CurrencyCode,
        priceUnit: input.priceUnit ? (input.priceUnit as any) : null,
        moq: input.moq ? Number(input.moq) : null,
        moqUnit: input.moqUnit ? (input.moqUnit as any) : null,
        leadTimeDays: input.leadTimeDays ? Number(input.leadTimeDays) : null,
        incoterms: input.incoterm ? [input.incoterm as Incoterm] : [],
        paymentTerms: input.paymentTerm ? [input.paymentTerm] : [],
        availabilityStatus: (input.availabilityStatus as AvailabilityStatus) || AvailabilityStatus.MADE_TO_ORDER,
        monthlyCapacity: input.monthlyCapacity ? Number(input.monthlyCapacity) : null,
        monthlyCapacityUnit: input.monthlyCapacityUnit ? (input.monthlyCapacityUnit as any) : null,
        portsOfShipment: input.portsOfShipment,
        exportMarkets: input.exportMarkets,
        status: ListingStatus.PUBLISHED,
        publishedAt: new Date(),
        assets: input.imageUrl
          ? {
              create: {
                assetType: "IMAGE",
                assetUrl: input.imageUrl,
                altText: input.title
              }
            }
          : undefined
      },
      include: {
        organization: {
          include: {
            supplierProfile: true
          }
        }
      }
    });

    return {
      id: listing.id,
      source: "stored",
      title: listing.title,
      description: listing.description,
      category: input.category,
      hsCode: input.hsCode,
      priceLabel: formatPriceLabel(
        input.priceMin ? Number(input.priceMin) : undefined,
        input.priceMax ? Number(input.priceMax) : undefined,
        input.priceCurrency,
        input.priceUnit
      ),
      moqLabel: formatMoqLabel(input.moq, input.moqUnit),
      leadTimeLabel: formatLeadTimeLabel(input.leadTimeDays),
      supplierName: listing.organization.displayName,
      verificationTier: toVerificationTierLabel(
        listing.organization.supplierProfile?.verificationTier || "UNVERIFIED"
      ),
      exportMarkets: input.exportMarkets,
      location: listing.organization.countryCode,
      detailHref: `/marketplace/product/${listing.id}`,
      createdAtLabel: "Just created",
      supplierOrganizationId: listing.organizationId,
      priceMin: input.priceMin ? Number(input.priceMin) : undefined,
      priceMax: input.priceMax ? Number(input.priceMax) : undefined,
      priceCurrency: input.priceCurrency,
      priceUnit: input.priceUnit,
      paymentTerm: input.paymentTerm,
      incoterm: input.incoterm,
      availabilityStatus: input.availabilityStatus,
      monthlyCapacityLabel: input.monthlyCapacity
        ? `${input.monthlyCapacity} ${input.monthlyCapacityUnit || ""} / month`.trim()
        : undefined,
      supplierProfileStatus: listing.organization.supplierProfile?.isSearchable
        ? "Searchable supplier profile"
        : "Profile still gaining trust depth",
      supplierContact: listing.organization.contactEmail || listing.organization.contactPhone || undefined,
      portsOfShipment: input.portsOfShipment
    } satisfies MarketplaceListingDetail;
  });

  if (prismaListing.source === "prisma") {
    return prismaListing.value;
  }

  const store = await readPreviewStore();
  const organization = store.organizations.find((entry) => entry.id === session.organizationId);
  const supplierProfile = store.supplierProfiles.find((entry) => entry.organizationId === session.organizationId);

  if (!organization) {
    return null;
  }

  const now = new Date().toISOString();
  const listingId = randomUUID();

  store.productListings.push({
    id: listingId,
    organizationId: session.organizationId,
    title: input.title,
    description: input.description,
    category: input.category,
    hsCode: input.hsCode,
    priceMin: input.priceMin ? Number(input.priceMin) : undefined,
    priceMax: input.priceMax ? Number(input.priceMax) : undefined,
    priceCurrency: input.priceCurrency,
    priceUnit: input.priceUnit,
    moq: input.moq,
    moqUnit: input.moqUnit,
    leadTimeDays: input.leadTimeDays,
    incoterm: input.incoterm,
    paymentTerm: input.paymentTerm,
    availabilityStatus: input.availabilityStatus,
    exportMarkets: input.exportMarkets,
    portsOfShipment: input.portsOfShipment,
    monthlyCapacity: input.monthlyCapacity,
    monthlyCapacityUnit: input.monthlyCapacityUnit,
    imageUrl: input.imageUrl,
    status: "PUBLISHED",
    createdAt: now,
    updatedAt: now
  });

  await writePreviewStore(store);

  return {
    id: listingId,
    source: "stored",
    title: input.title,
    description: input.description,
    category: input.category,
    hsCode: input.hsCode,
    priceLabel: formatPriceLabel(
      input.priceMin ? Number(input.priceMin) : undefined,
      input.priceMax ? Number(input.priceMax) : undefined,
      input.priceCurrency,
      input.priceUnit
    ),
    moqLabel: formatMoqLabel(input.moq, input.moqUnit),
    leadTimeLabel: formatLeadTimeLabel(input.leadTimeDays),
    supplierName: organization.displayName,
    verificationTier: toVerificationTierLabel(supplierProfile?.verificationTier || "UNVERIFIED"),
    exportMarkets: input.exportMarkets,
    location: organization.countryCode,
    detailHref: `/marketplace/product/${listingId}`,
    createdAtLabel: "Just created",
    supplierOrganizationId: organization.id,
    priceMin: input.priceMin ? Number(input.priceMin) : undefined,
    priceMax: input.priceMax ? Number(input.priceMax) : undefined,
    priceCurrency: input.priceCurrency,
    priceUnit: input.priceUnit,
    paymentTerm: input.paymentTerm,
    incoterm: input.incoterm,
    availabilityStatus: input.availabilityStatus,
    monthlyCapacityLabel: input.monthlyCapacity
      ? `${input.monthlyCapacity} ${input.monthlyCapacityUnit || ""} / month`.trim()
      : undefined,
    supplierProfileStatus: supplierProfile?.searchable ? "Searchable supplier profile" : "Profile saved",
    supplierContact: organization.contactEmail || organization.contactPhone,
    portsOfShipment: input.portsOfShipment
  };
}

export async function getMarketplaceListings(filters?: {
  query?: string;
  category?: string;
  hsCode?: string;
}): Promise<MarketplaceListingSummary[]> {
  const prismaListings = await withPrismaFallback(async (prisma) => {
    const listings = await prisma.productListing.findMany({
      where: {
        status: ListingStatus.PUBLISHED
      },
      include: {
        organization: {
          include: {
            supplierProfile: true
          }
        },
        primaryCategory: true,
        primaryHsCode: true
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 25
    });

    return listings.map((listing) => ({
      id: listing.id,
      source: "stored" as const,
      title: listing.title,
      description: listing.description,
      category: listing.primaryCategory.name,
      hsCode: listing.primaryHsCode?.code || "N/A",
      priceLabel: formatPriceLabel(
        listing.priceMin ? Number(listing.priceMin) : undefined,
        listing.priceMax ? Number(listing.priceMax) : undefined,
        listing.priceCurrency || undefined,
        listing.priceUnit || undefined
      ),
      moqLabel: formatMoqLabel(listing.moq ? Number(listing.moq) : null, listing.moqUnit || undefined),
      leadTimeLabel: formatLeadTimeLabel(listing.leadTimeDays),
      supplierName: listing.organization.displayName,
      verificationTier: toVerificationTierLabel(
        listing.organization.supplierProfile?.verificationTier || "UNVERIFIED"
      ),
      exportMarkets: listing.exportMarkets,
      location: listing.organization.countryCode,
      detailHref: `/marketplace/product/${listing.id}`,
      createdAtLabel: new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric"
      }).format(listing.createdAt),
      supplierOrganizationId: listing.organizationId
    }));
  });

  const databaseListings = prismaListings.source === "prisma" ? prismaListings.value : [];
  const fileStore = prismaListings.source === "preview" ? await readPreviewStore() : null;
  const storedListings = (fileStore?.productListings || []).map((listing) => {
    const organization = fileStore?.organizations.find((entry) => entry.id === listing.organizationId);
    const supplierProfile = fileStore?.supplierProfiles.find(
      (entry) => entry.organizationId === listing.organizationId
    );

    return {
      id: listing.id,
      source: "stored" as const,
      title: listing.title,
      description: listing.description,
      category: listing.category,
      hsCode: listing.hsCode,
      priceLabel: formatPriceLabel(
        listing.priceMin,
        listing.priceMax,
        listing.priceCurrency,
        listing.priceUnit
      ),
      moqLabel: formatMoqLabel(listing.moq, listing.moqUnit),
      leadTimeLabel: formatLeadTimeLabel(listing.leadTimeDays),
      supplierName: organization?.displayName || "SourceCentral Supplier",
      verificationTier: toVerificationTierLabel(supplierProfile?.verificationTier || "UNVERIFIED"),
      exportMarkets: listing.exportMarkets,
      location: organization?.countryCode,
      detailHref: `/marketplace/product/${listing.id}`,
      createdAtLabel: "Recently added",
      supplierOrganizationId: listing.organizationId
    };
  });

  const combined = [...databaseListings, ...storedListings, ...demoMarketplaceListings].filter(
    (listing) => {
      const query = filters?.query?.trim().toLowerCase();
      const category = filters?.category?.trim().toLowerCase();
      const hsCode = filters?.hsCode?.trim().toLowerCase();

      if (query) {
        const haystack = [listing.title, listing.description, listing.category, listing.supplierName, listing.hsCode]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(query)) {
          return false;
        }
      }

      if (category && listing.category.toLowerCase() !== category) {
        return false;
      }

      if (hsCode && !listing.hsCode.toLowerCase().includes(hsCode)) {
        return false;
      }

      return true;
    }
  );

  return combined.map((listing) => ({
    id: listing.id,
    source: listing.source,
    title: listing.title,
    description: listing.description,
    category: listing.category,
    hsCode: listing.hsCode,
    priceLabel: listing.priceLabel,
    moqLabel: listing.moqLabel,
    leadTimeLabel: listing.leadTimeLabel,
    supplierName: listing.supplierName,
    verificationTier: listing.verificationTier,
    exportMarkets: listing.exportMarkets,
    location: listing.location,
    detailHref: `/marketplace/product/${listing.id}`,
    createdAtLabel: listing.createdAtLabel
  }));
}

export async function getMarketplaceListingById(id: string): Promise<MarketplaceListingDetail | null> {
  const demoListing = demoMarketplaceListings.find((listing) => listing.id === id);

  if (demoListing) {
    return demoListing;
  }

  const prismaListing = await withPrismaFallback(async (prisma) => {
    const listing = await prisma.productListing.findUnique({
      where: { id },
      include: {
        organization: {
          include: {
            supplierProfile: true
          }
        },
        primaryCategory: true,
        primaryHsCode: true
      }
    });

    if (!listing) {
      return null;
    }

    return {
      id: listing.id,
      source: "stored",
      title: listing.title,
      description: listing.description,
      category: listing.primaryCategory.name,
      hsCode: listing.primaryHsCode?.code || "N/A",
      priceLabel: formatPriceLabel(
        listing.priceMin ? Number(listing.priceMin) : undefined,
        listing.priceMax ? Number(listing.priceMax) : undefined,
        listing.priceCurrency || undefined,
        listing.priceUnit || undefined
      ),
      moqLabel: formatMoqLabel(listing.moq ? Number(listing.moq) : null, listing.moqUnit || undefined),
      leadTimeLabel: formatLeadTimeLabel(listing.leadTimeDays),
      supplierName: listing.organization.displayName,
      verificationTier: toVerificationTierLabel(
        listing.organization.supplierProfile?.verificationTier || "UNVERIFIED"
      ),
      exportMarkets: listing.exportMarkets,
      location: listing.organization.countryCode,
      detailHref: `/marketplace/product/${listing.id}`,
      createdAtLabel: new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric"
      }).format(listing.createdAt),
      supplierOrganizationId: listing.organizationId,
      priceMin: listing.priceMin ? Number(listing.priceMin) : undefined,
      priceMax: listing.priceMax ? Number(listing.priceMax) : undefined,
      priceCurrency: listing.priceCurrency || undefined,
      priceUnit: listing.priceUnit || undefined,
      paymentTerm: listing.paymentTerms[0],
      incoterm: listing.incoterms[0] || undefined,
      availabilityStatus: listing.availabilityStatus,
      monthlyCapacityLabel: listing.monthlyCapacity
        ? `${listing.monthlyCapacity} ${listing.monthlyCapacityUnit || ""} / month`.trim()
        : undefined,
      supplierProfileStatus: listing.organization.supplierProfile?.isSearchable
        ? "Searchable supplier profile"
        : "Profile still being reviewed",
      supplierContact: listing.organization.contactEmail || listing.organization.contactPhone || undefined,
      portsOfShipment: listing.portsOfShipment
    } satisfies MarketplaceListingDetail;
  });

  if (prismaListing.source === "prisma") {
    return prismaListing.value;
  }

  const store = await readPreviewStore();
  const listing = store.productListings.find((entry) => entry.id === id);

  if (!listing) {
    return null;
  }

  const organization = store.organizations.find((entry) => entry.id === listing.organizationId);
  const supplierProfile = store.supplierProfiles.find((entry) => entry.organizationId === listing.organizationId);

  return {
    id: listing.id,
    source: "stored",
    title: listing.title,
    description: listing.description,
    category: listing.category,
    hsCode: listing.hsCode,
    priceLabel: formatPriceLabel(listing.priceMin, listing.priceMax, listing.priceCurrency, listing.priceUnit),
    moqLabel: formatMoqLabel(listing.moq, listing.moqUnit),
    leadTimeLabel: formatLeadTimeLabel(listing.leadTimeDays),
    supplierName: organization?.displayName || "SourceCentral Supplier",
    verificationTier: toVerificationTierLabel(supplierProfile?.verificationTier || "UNVERIFIED"),
    exportMarkets: listing.exportMarkets,
    location: organization?.countryCode,
    detailHref: `/marketplace/product/${listing.id}`,
    createdAtLabel: "Recently added",
    supplierOrganizationId: listing.organizationId,
    priceMin: listing.priceMin,
    priceMax: listing.priceMax,
    priceCurrency: listing.priceCurrency,
    priceUnit: listing.priceUnit,
    paymentTerm: listing.paymentTerm,
    incoterm: listing.incoterm,
    availabilityStatus: listing.availabilityStatus,
    monthlyCapacityLabel: listing.monthlyCapacity
      ? `${listing.monthlyCapacity} ${listing.monthlyCapacityUnit || ""} / month`.trim()
      : undefined,
    supplierProfileStatus: supplierProfile?.searchable ? "Searchable supplier profile" : "Profile saved",
    supplierContact: organization?.contactEmail || organization?.contactPhone,
    portsOfShipment: listing.portsOfShipment
  };
}

export async function createRfqForSession(
  session: AppSession,
  input: CreateRfqInput
): Promise<RfqSnapshot | null> {
  if (session.role !== "buyer") {
    return null;
  }

  const listing = await getMarketplaceListingById(input.listingId);

  if (!listing || !listing.supplierOrganizationId) {
    return null;
  }

  const supplierOrganizationId = listing.supplierOrganizationId;

  const prismaRfq = await withPrismaFallback(async (prisma) => {
    const rfq = await prisma.rfq.create({
      data: {
        buyerOrganizationId: session.organizationId,
        productListingId: input.listingId,
        productNameSnapshot: listing.title,
        quantity: input.quantity ? Number(input.quantity) : null,
        quantityUnit: input.quantityUnit ? (input.quantityUnit as UnitOfMeasure) : null,
        targetPrice: input.targetPrice ? Number(input.targetPrice) : null,
        targetPriceCurrency: input.targetPriceCurrency
          ? (input.targetPriceCurrency as CurrencyCode)
          : null,
        deliveryDate: input.deliveryDate ? new Date(input.deliveryDate) : null,
        destinationPort: input.destinationPort || null,
        incotermsPreference: input.incotermPreference
          ? (input.incotermPreference as Incoterm)
          : null,
        certificationRequirements: input.certificationRequirements,
        notes: input.notes || null,
        status: RfqStatus.SUBMITTED
      }
    });

    return buildRfqSnapshot({
      id: rfq.id,
      buyerOrganizationId: rfq.buyerOrganizationId,
      buyerOrganizationName: session.organizationName,
      supplierOrganizationId,
      supplierName: listing.supplierName,
      productListingId: rfq.productListingId,
      productTitle: rfq.productNameSnapshot,
      quantity: rfq.quantity ? Number(rfq.quantity) : undefined,
      quantityUnit: rfq.quantityUnit,
      targetPrice: rfq.targetPrice ? Number(rfq.targetPrice) : undefined,
      targetPriceCurrency: rfq.targetPriceCurrency,
      destinationPort: rfq.destinationPort,
      deliveryDate: rfq.deliveryDate,
      status: rfq.status,
      notes: rfq.notes,
      certificationRequirements: rfq.certificationRequirements,
      createdAt: rfq.createdAt,
      quotes: []
    });
  });

  if (prismaRfq.source === "prisma") {
    return prismaRfq.value;
  }

  const store = await readPreviewStore();
  const now = new Date().toISOString();
  const rfqId = randomUUID();

  store.rfqs.push({
    id: rfqId,
    buyerOrganizationId: session.organizationId,
    supplierOrganizationId,
    productListingId: input.listingId,
    productNameSnapshot: listing.title,
    quantity: input.quantity,
    quantityUnit: input.quantityUnit,
    targetPrice: input.targetPrice ? Number(input.targetPrice) : undefined,
    targetPriceCurrency: input.targetPriceCurrency,
    deliveryDate: input.deliveryDate,
    destinationPort: input.destinationPort,
    incotermsPreference: input.incotermPreference,
    certificationRequirements: input.certificationRequirements,
    notes: input.notes,
    status: "SUBMITTED",
    createdAt: now,
    updatedAt: now
  });

  await writePreviewStore(store);

  return buildRfqSnapshot({
    id: rfqId,
    buyerOrganizationId: session.organizationId,
    buyerOrganizationName: session.organizationName,
    supplierOrganizationId,
    supplierName: listing.supplierName,
    productListingId: input.listingId,
    productTitle: listing.title,
    quantity: input.quantity,
    quantityUnit: input.quantityUnit,
    targetPrice: input.targetPrice ? Number(input.targetPrice) : undefined,
    targetPriceCurrency: input.targetPriceCurrency,
    destinationPort: input.destinationPort,
    deliveryDate: input.deliveryDate,
    status: "SUBMITTED",
    notes: input.notes,
    certificationRequirements: input.certificationRequirements,
    createdAt: now,
    quotes: []
  });
}

export async function createQuoteForSession(
  session: AppSession,
  input: CreateQuoteInput
): Promise<QuoteSnapshot | null> {
  if (session.role === "buyer") {
    return null;
  }

  const prismaQuote = await withPrismaFallback(async (prisma) => {
    const rfq = await prisma.rfq.findUnique({
      where: { id: input.rfqId }
    });

    if (!rfq) {
      return null;
    }

    const listing =
      rfq.productListingId
        ? await prisma.productListing.findUnique({
            where: { id: rfq.productListingId }
          })
        : null;

    if (listing && listing.organizationId !== session.organizationId) {
      return null;
    }

    const quote = await prisma.quote.create({
      data: {
        rfqId: input.rfqId,
        supplierOrganizationId: session.organizationId,
        status: QuoteStatus.SENT,
        notes: input.notes || null,
        lineItems: {
          create: {
            price: input.price ? Number(input.price) : null,
            currency: input.currency ? (input.currency as CurrencyCode) : null,
            priceUnit: input.priceUnit ? (input.priceUnit as UnitOfMeasure) : null,
            minimumOrderQuantity: input.moq ? Number(input.moq) : null,
            moqUnit: input.moqUnit ? (input.moqUnit as UnitOfMeasure) : null,
            leadTimeDays: input.leadTimeDays ? Number(input.leadTimeDays) : null,
            incoterms: input.incoterm ? (input.incoterm as Incoterm) : null,
            paymentTerms: input.paymentTerm || null
          }
        }
      },
      include: {
        supplierOrganization: true,
        lineItems: true
      }
    });

    await prisma.rfq.update({
      where: { id: input.rfqId },
      data: {
        status: RfqStatus.QUOTED
      }
    });

    const lineItem = quote.lineItems[0];

    return buildQuoteSnapshot({
      id: quote.id,
      supplierOrganizationId: quote.supplierOrganizationId,
      supplierName: quote.supplierOrganization.displayName,
      price: lineItem?.price ? Number(lineItem.price) : undefined,
      currency: lineItem?.currency || undefined,
      priceUnit: lineItem?.priceUnit || undefined,
      moq: lineItem?.minimumOrderQuantity ? Number(lineItem.minimumOrderQuantity) : undefined,
      moqUnit: lineItem?.moqUnit || undefined,
      leadTimeDays: lineItem?.leadTimeDays || undefined,
      incoterm: lineItem?.incoterms || undefined,
      paymentTerm: lineItem?.paymentTerms || undefined,
      notes: quote.notes,
      createdAt: quote.createdAt
    });
  });

  if (prismaQuote.source === "prisma") {
    return prismaQuote.value;
  }

  const store = await readPreviewStore();
  const rfq = store.rfqs.find((entry) => entry.id === input.rfqId);

  if (!rfq || rfq.supplierOrganizationId !== session.organizationId) {
    return null;
  }

  const now = new Date().toISOString();
  const quoteId = randomUUID();

  store.quotes.push({
    id: quoteId,
    rfqId: input.rfqId,
    supplierOrganizationId: session.organizationId,
    price: input.price ? Number(input.price) : undefined,
    currency: input.currency,
    priceUnit: input.priceUnit,
    minimumOrderQuantity: input.moq,
    moqUnit: input.moqUnit,
    leadTimeDays: input.leadTimeDays,
    incoterm: input.incoterm,
    paymentTerm: input.paymentTerm,
    notes: input.notes,
    status: "SENT",
    createdAt: now,
    updatedAt: now
  });

  rfq.status = "QUOTED";
  rfq.updatedAt = now;

  await writePreviewStore(store);

  return buildQuoteSnapshot({
    id: quoteId,
    supplierOrganizationId: session.organizationId,
    supplierName: session.organizationName,
    price: input.price ? Number(input.price) : undefined,
    currency: input.currency,
    priceUnit: input.priceUnit,
    moq: input.moq,
    moqUnit: input.moqUnit,
    leadTimeDays: input.leadTimeDays,
    incoterm: input.incoterm,
    paymentTerm: input.paymentTerm,
    notes: input.notes,
    createdAt: now
  });
}

function buildSavedProductPediaBriefSummary(params: {
  id: string;
  query: string;
  normalizedQuery: string;
  productName: string;
  hsCode?: string | null;
  intelligenceMode: string;
  confidenceLabel?: string | null;
  summary?: string | null;
  supplierMatchCount: number;
  savedAt: string | Date;
}): SavedProductPediaBriefSummary {
  return {
    id: params.id,
    query: params.query,
    normalizedQuery: params.normalizedQuery,
    productName: params.productName,
    hsCode: params.hsCode || undefined,
    intelligenceModeLabel: toIntelligenceModeLabel(
      params.intelligenceMode as ProductPediaIntelligenceMode
    ),
    confidenceLabel: params.confidenceLabel || undefined,
    summary:
      params.summary ||
      `${params.productName} was saved as a reusable ProductPedia sourcing brief.`,
    supplierMatchCountLabel: toSupplierMatchCountLabel(params.supplierMatchCount),
    savedAtLabel: formatDateLabel(params.savedAt) || "Saved recently",
    href: `/productpedia?q=${encodeURIComponent(params.query)}`
  };
}

function buildSavedShortlistListingSummary(params: {
  id: string;
  listingId: string;
  title: string;
  supplierName: string;
  hsCode?: string | null;
  verificationTier?: string | null;
  priceLabel?: string | null;
  leadTimeLabel?: string | null;
  href: string;
  savedAt: string | Date;
}): SavedShortlistListingSummary {
  return {
    id: params.id,
    listingId: params.listingId,
    title: params.title,
    supplierName: params.supplierName,
    hsCode: params.hsCode || undefined,
    verificationTier: params.verificationTier || undefined,
    priceLabel: params.priceLabel || undefined,
    leadTimeLabel: params.leadTimeLabel || undefined,
    savedAtLabel: formatDateLabel(params.savedAt) || "Saved recently",
    href: params.href
  };
}

async function getBuyerWorkspaceData(
  session: AppSession
): Promise<Pick<DashboardData, "savedBriefs" | "shortlistedListings">> {
  if (session.role !== "buyer") {
    return {
      savedBriefs: [],
      shortlistedListings: []
    };
  }

  const prismaWorkspace = await withPrismaFallback(async (prisma) => {
    const buyerProfileId = await getBuyerProfileIdForSession(prisma, session);

    if (!buyerProfileId) {
      return {
        savedBriefs: [],
        shortlistedListings: []
      };
    }

    const [savedBriefs, shortlistedListings] = await Promise.all([
      prisma.savedProductPediaBrief.findMany({
        where: {
          buyerProfileId
        },
        orderBy: {
          updatedAt: "desc"
        },
        take: 6
      }),
      prisma.savedShortlistListing.findMany({
        where: {
          buyerProfileId
        },
        orderBy: {
          updatedAt: "desc"
        },
        take: 8
      })
    ]);

    return {
      savedBriefs: savedBriefs.map((item) =>
        buildSavedProductPediaBriefSummary({
          id: item.id,
          query: item.querySnapshot,
          normalizedQuery: item.normalizedQuerySnapshot,
          productName: item.productNameSnapshot,
          hsCode: item.hsCodeSnapshot,
          intelligenceMode: item.intelligenceMode,
          confidenceLabel: item.confidenceLabel,
          summary: item.summarySnapshot,
          supplierMatchCount: item.supplierMatchCount,
          savedAt: item.updatedAt
        })
      ),
      shortlistedListings: shortlistedListings.map((item) =>
        buildSavedShortlistListingSummary({
          id: item.id,
          listingId: item.listingIdSnapshot,
          title: item.titleSnapshot,
          supplierName: item.supplierNameSnapshot,
          hsCode: item.hsCodeSnapshot,
          verificationTier: item.verificationTierSnapshot,
          priceLabel: item.priceLabelSnapshot,
          leadTimeLabel: item.leadTimeLabelSnapshot,
          href: item.marketplaceHrefSnapshot,
          savedAt: item.updatedAt
        })
      )
    };
  });

  if (prismaWorkspace.source === "prisma") {
    return prismaWorkspace.value;
  }

  const store = await readPreviewStore();

  return {
    savedBriefs: store.savedProductPediaBriefs
      .filter((entry) => entry.buyerOrganizationId === session.organizationId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .slice(0, 6)
      .map((item) =>
        buildSavedProductPediaBriefSummary({
          id: item.id,
          query: item.querySnapshot,
          normalizedQuery: item.normalizedQuerySnapshot,
          productName: item.productNameSnapshot,
          hsCode: item.hsCodeSnapshot,
          intelligenceMode: item.intelligenceMode,
          confidenceLabel: item.confidenceLabel,
          summary: item.summarySnapshot,
          supplierMatchCount: item.supplierMatchCount,
          savedAt: item.updatedAt
        })
      ),
    shortlistedListings: store.savedShortlistListings
      .filter((entry) => entry.buyerOrganizationId === session.organizationId)
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .slice(0, 8)
      .map((item) =>
        buildSavedShortlistListingSummary({
          id: item.id,
          listingId: item.listingIdSnapshot,
          title: item.titleSnapshot,
          supplierName: item.supplierNameSnapshot,
          hsCode: item.hsCodeSnapshot,
          verificationTier: item.verificationTierSnapshot,
          priceLabel: item.priceLabelSnapshot,
          leadTimeLabel: item.leadTimeLabelSnapshot,
          href: item.marketplaceHrefSnapshot,
          savedAt: item.updatedAt
        })
      )
  };
}

export async function getDashboardData(session: AppSession): Promise<DashboardData> {
  const prismaData = await withPrismaFallback(async (prisma) => {
    if (session.role === "buyer") {
      const buyerWorkspace = await getBuyerWorkspaceData(session);
      const rfqs = await prisma.rfq.findMany({
        where: {
          buyerOrganizationId: session.organizationId
        },
        include: {
          quotes: {
            include: {
              supplierOrganization: true,
              lineItems: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      });

      return {
        role: session.role,
        organizationName: session.organizationName,
        buyerRfqs: rfqs.map((rfq) =>
          buildRfqSnapshot({
            id: rfq.id,
            buyerOrganizationId: rfq.buyerOrganizationId,
            buyerOrganizationName: session.organizationName,
            supplierOrganizationId: rfq.quotes[0]?.supplierOrganizationId || "",
            supplierName: rfq.quotes[0]?.supplierOrganization.displayName || "Supplier pending",
            productListingId: rfq.productListingId,
            productTitle: rfq.productNameSnapshot,
            quantity: rfq.quantity ? Number(rfq.quantity) : undefined,
            quantityUnit: rfq.quantityUnit,
            targetPrice: rfq.targetPrice ? Number(rfq.targetPrice) : undefined,
            targetPriceCurrency: rfq.targetPriceCurrency,
            destinationPort: rfq.destinationPort,
            deliveryDate: rfq.deliveryDate,
            status: rfq.status,
            notes: rfq.notes,
            certificationRequirements: rfq.certificationRequirements,
            createdAt: rfq.createdAt,
            quotes: rfq.quotes.map((quote) =>
              buildQuoteSnapshot({
                id: quote.id,
                supplierOrganizationId: quote.supplierOrganizationId,
                supplierName: quote.supplierOrganization.displayName,
                price: quote.lineItems[0]?.price ? Number(quote.lineItems[0].price) : undefined,
                currency: quote.lineItems[0]?.currency,
                priceUnit: quote.lineItems[0]?.priceUnit,
                moq: quote.lineItems[0]?.minimumOrderQuantity
                  ? Number(quote.lineItems[0].minimumOrderQuantity)
                  : undefined,
                moqUnit: quote.lineItems[0]?.moqUnit,
                leadTimeDays: quote.lineItems[0]?.leadTimeDays,
                incoterm: quote.lineItems[0]?.incoterms,
                paymentTerm: quote.lineItems[0]?.paymentTerms,
                notes: quote.notes,
                createdAt: quote.createdAt
              })
            )
          })
        ),
        supplierRfqs: [],
        savedBriefs: buyerWorkspace.savedBriefs,
        shortlistedListings: buyerWorkspace.shortlistedListings
      } satisfies DashboardData;
    }

    const rfqs = await prisma.rfq.findMany({
      where: {
        productListing: {
          organizationId: session.organizationId
        }
      },
      include: {
        buyerOrganization: true,
        quotes: {
          include: {
            supplierOrganization: true,
            lineItems: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return {
      role: session.role,
      organizationName: session.organizationName,
      buyerRfqs: [],
      supplierRfqs: rfqs.map((rfq) =>
        buildRfqSnapshot({
          id: rfq.id,
          buyerOrganizationId: rfq.buyerOrganizationId,
          buyerOrganizationName: rfq.buyerOrganization.displayName,
          supplierOrganizationId: session.organizationId,
          supplierName: session.organizationName,
          productListingId: rfq.productListingId,
          productTitle: rfq.productNameSnapshot,
          quantity: rfq.quantity ? Number(rfq.quantity) : undefined,
          quantityUnit: rfq.quantityUnit,
          targetPrice: rfq.targetPrice ? Number(rfq.targetPrice) : undefined,
          targetPriceCurrency: rfq.targetPriceCurrency,
          destinationPort: rfq.destinationPort,
          deliveryDate: rfq.deliveryDate,
          status: rfq.status,
          notes: rfq.notes,
          certificationRequirements: rfq.certificationRequirements,
          createdAt: rfq.createdAt,
          quotes: rfq.quotes.map((quote) =>
            buildQuoteSnapshot({
              id: quote.id,
              supplierOrganizationId: quote.supplierOrganizationId,
              supplierName: quote.supplierOrganization.displayName,
              price: quote.lineItems[0]?.price ? Number(quote.lineItems[0].price) : undefined,
              currency: quote.lineItems[0]?.currency,
              priceUnit: quote.lineItems[0]?.priceUnit,
              moq: quote.lineItems[0]?.minimumOrderQuantity
                ? Number(quote.lineItems[0].minimumOrderQuantity)
                : undefined,
              moqUnit: quote.lineItems[0]?.moqUnit,
              leadTimeDays: quote.lineItems[0]?.leadTimeDays,
              incoterm: quote.lineItems[0]?.incoterms,
              paymentTerm: quote.lineItems[0]?.paymentTerms,
              notes: quote.notes,
              createdAt: quote.createdAt
            })
          )
        })
      ),
      savedBriefs: [],
      shortlistedListings: []
    } satisfies DashboardData;
  });

  if (prismaData.source === "prisma") {
    return prismaData.value;
  }

  const store = await readPreviewStore();

  const resolveOrganizationName = (organizationId: string) =>
    store.organizations.find((entry) => entry.id === organizationId)?.displayName || "Organization";

  const resolveQuotesForRfq = (rfqId: string): QuoteSnapshot[] =>
    store.quotes
      .filter((quote) => quote.rfqId === rfqId)
      .map((quote) =>
        buildQuoteSnapshot({
          id: quote.id,
          supplierOrganizationId: quote.supplierOrganizationId,
          supplierName: resolveOrganizationName(quote.supplierOrganizationId),
          price: quote.price,
          currency: quote.currency,
          priceUnit: quote.priceUnit,
          moq: quote.minimumOrderQuantity,
          moqUnit: quote.moqUnit,
          leadTimeDays: quote.leadTimeDays,
          incoterm: quote.incoterm,
          paymentTerm: quote.paymentTerm,
          notes: quote.notes,
          createdAt: quote.createdAt
        })
      );

  const storedRfqs = store.rfqs.map((rfq) =>
    buildRfqSnapshot({
      id: rfq.id,
      buyerOrganizationId: rfq.buyerOrganizationId,
      buyerOrganizationName: resolveOrganizationName(rfq.buyerOrganizationId),
      supplierOrganizationId: rfq.supplierOrganizationId,
      supplierName: resolveOrganizationName(rfq.supplierOrganizationId),
      productListingId: rfq.productListingId,
      productTitle: rfq.productNameSnapshot,
      quantity: rfq.quantity,
      quantityUnit: rfq.quantityUnit,
      targetPrice: rfq.targetPrice,
      targetPriceCurrency: rfq.targetPriceCurrency,
      destinationPort: rfq.destinationPort,
      deliveryDate: rfq.deliveryDate,
      status: rfq.status,
      notes: rfq.notes,
      certificationRequirements: rfq.certificationRequirements,
      createdAt: rfq.createdAt,
      quotes: resolveQuotesForRfq(rfq.id)
    })
  );
  const buyerWorkspace =
    session.role === "buyer"
      ? await getBuyerWorkspaceData(session)
      : {
          savedBriefs: [],
          shortlistedListings: []
        };

  return {
    role: session.role,
    organizationName: session.organizationName,
    buyerRfqs:
      session.role === "buyer"
        ? storedRfqs.filter((rfq) => rfq.buyerOrganizationId === session.organizationId)
        : [],
    supplierRfqs:
      session.role !== "buyer"
        ? storedRfqs.filter((rfq) => rfq.supplierOrganizationId === session.organizationId)
        : [],
    savedBriefs: buyerWorkspace.savedBriefs,
    shortlistedListings: buyerWorkspace.shortlistedListings
  };
}

function normalizeProductPediaQuery(query: string): string {
  return query.trim().toLowerCase();
}

function normalizeHsCode(value: string): string {
  return value.replace(/\./g, "");
}

function titleCase(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
    .join(" ");
}

function formatRelativeDateLabel(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) {
    return "Today";
  }

  if (diffDays === 1) {
    return "1 day ago";
  }

  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  return formatDateLabel(date) || "Recently";
}

function addDays(value: Date, days: number): Date {
  return new Date(value.getTime() + days * 24 * 60 * 60 * 1000);
}

function resolveFreshnessState(freshUntil: Date, now: Date): ProductPediaFreshnessState {
  const msRemaining = freshUntil.getTime() - now.getTime();

  if (msRemaining <= 0) {
    return "stale";
  }

  if (msRemaining <= 3 * 24 * 60 * 60 * 1000) {
    return "warming";
  }

  return "fresh";
}

function toIntelligenceModeLabel(mode: ProductPediaIntelligenceMode): string {
  switch (mode) {
    case "seeded_trade_brief":
      return "Seeded trade brief + live marketplace";
    case "marketplace_match":
      return "Marketplace-backed intelligence draft";
    default:
      return "Exploratory sourcing brief";
  }
}

function toSearchCountLabel(count: number): string {
  return count === 1 ? "1 intelligence run" : `${count} intelligence runs`;
}

function toSupplierMatchCountLabel(count: number): string {
  return count === 1 ? "1 supplier match" : `${count} supplier matches`;
}

function detectSearchType(query: string): ProductPediaSearchType {
  const normalized = normalizeProductPediaQuery(query);

  if (/^\d{4}\.?\d{2,4}$/.test(normalized)) {
    return "hs_code";
  }

  if (normalized.length > 0) {
    return "product";
  }

  return "generic";
}

function toQueryType(searchType: ProductPediaSearchType): QueryType {
  switch (searchType) {
    case "hs_code":
      return QueryType.HS_CODE;
    case "product":
      return QueryType.PRODUCT_NAME;
    default:
      return QueryType.TRADE_TERM;
  }
}

function toSourceMixLabel(mode: ProductPediaIntelligenceMode, supplierMatchCount: number): string {
  if (mode === "seeded_trade_brief") {
    return supplierMatchCount > 0
      ? "Persisted trade snapshots layered with live supplier matches"
      : "Persisted trade snapshots ready for supplier handoff once listings deepen";
  }

  if (mode === "marketplace_match") {
    return supplierMatchCount > 0
      ? "Marketplace similarity and HS-code signals are carrying this brief"
      : "Marketplace-led discovery with partial HS-code resolution";
  }

  return "Exploratory brief built from early search intent with limited structured coverage";
}

function buildProductPediaSourceNotes(params: {
  mode: ProductPediaIntelligenceMode;
  query: string;
  seed: DemoTradeIntelligenceSeed | null;
  storedSnapshot: StoredTradeIntelligenceSnapshot | null;
  supplierMatchCount: number;
  generatedAt: Date;
}): ProductPediaSourceNote[] {
  const notes: ProductPediaSourceNote[] = [];

  if (params.storedSnapshot) {
    notes.push({
      label: params.storedSnapshot.trade.payload.sourceLabel,
      detail: `Persisted trade snapshot for HS ${params.storedSnapshot.trade.payload.hsCode} covering ${params.storedSnapshot.trade.payload.productName} is now feeding this ProductPedia brief.`,
      freshnessLabel: `Snapshot ${formatDateLabel(params.storedSnapshot.trade.snapshotMonth) || params.storedSnapshot.trade.snapshotMonth.toISOString()}`
    });
  } else if (params.seed) {
    notes.push({
      label: params.seed.sourceLabel || "SourceCentral trade brief",
      detail: `Structured trade context for HS ${params.seed.hsCode} using our seeded research model for ${params.seed.productName}.`,
      freshnessLabel: `Snapshot ${formatDateLabel(params.seed.snapshotMonth) || params.seed.snapshotMonth}`
    });
  } else {
    notes.push({
      label: "Coverage gap detected",
      detail: `The query "${params.query}" is not mapped to a structured trade brief yet, so ProductPedia is leaning on live marketplace similarity.`,
      freshnessLabel: "Analyst backfill needed"
    });
  }

  notes.push({
    label: "Marketplace supplier activity",
    detail:
      params.supplierMatchCount > 0
        ? `${params.supplierMatchCount} supplier matches cross-checked against currently visible marketplace listings.`
        : "No supplier matches are available yet for this brief, which is a signal to deepen listing coverage.",
    freshnessLabel: `Synced ${formatRelativeDateLabel(params.generatedAt)}`
  });

  if (params.storedSnapshot?.tariffs.length) {
    notes.push({
      label: "Tariff desk coverage",
      detail: `${params.storedSnapshot.tariffs.length} tariff and landed-cost snapshots are available for this HS code across active destination markets.`,
      freshnessLabel: `Latest ${formatDateLabel(params.storedSnapshot.tariffs[0].effectiveDate) || params.storedSnapshot.tariffs[0].effectiveDate.toISOString()}`
    });
  }

  if (params.mode !== "seeded_trade_brief") {
    notes.push({
      label: "Confidence boundary",
      detail:
        "This result is still useful for buyer momentum, but the exporter, tariff, and regulatory layers need a curated trade brief to become decision-grade.",
      freshnessLabel: "Upgrade path: structured source pack"
    });
  }

  return notes;
}

async function persistProductPediaReport(params: {
  query: string;
  normalizedQuery: string;
  searchType: ProductPediaSearchType;
  productName: string;
  hsCode: string;
  intelligenceMode: ProductPediaIntelligenceMode;
  confidenceLabel: string;
  confidenceScore: number;
  summary: string;
  marketSizeUsd?: number;
  topExporters: Array<{ country: string; value: string; share: string }>;
  topImporters: Array<{ country: string; value: string; share: string }>;
  indiaHighlights: string[];
  tariffHighlights: string[];
  regulatoryFlags: string[];
  pricingHighlights: string[];
  supplierMatches: ProductPediaSupplierMatch[];
  sourceNotes: ProductPediaSourceNote[];
  generatedAt: Date;
  freshUntil: Date;
  session?: AppSession | null;
}): Promise<{ reportId?: string; reportVersion: number; searchCount: number }> {
  const prismaStats = await withPrismaFallback(async (prisma) => {
    const buyerProfileId = await getBuyerProfileIdForSession(prisma, params.session);

    const resolvedHsCode =
      params.hsCode && params.hsCode !== "Unresolved"
        ? await prisma.hsCode.upsert({
            where: { code: params.hsCode },
            update: {
              description: params.productName
            },
            create: {
              code: params.hsCode,
              description: params.productName
            }
          })
        : null;

    const queryRecord = await prisma.productPediaQuery.upsert({
      where: { cacheKey: params.normalizedQuery },
      update: {
        rawQuery: params.query,
        normalizedQuery: params.normalizedQuery,
        parsedQueryType: toQueryType(params.searchType),
        resolvedHsCodeId: resolvedHsCode?.id || null,
        buyerProfileId: buyerProfileId || null,
        status: params.intelligenceMode
      },
      create: {
        rawQuery: params.query,
        normalizedQuery: params.normalizedQuery,
        parsedQueryType: toQueryType(params.searchType),
        resolvedHsCodeId: resolvedHsCode?.id || null,
        buyerProfileId: buyerProfileId || null,
        cacheKey: params.normalizedQuery,
        status: params.intelligenceMode
      }
    });

    const existingCount = await prisma.productPediaReport.count({
      where: { productPediaQueryId: queryRecord.id }
    });
    const reportVersion = existingCount + 1;

    const report = await prisma.productPediaReport.create({
      data: {
        productPediaQueryId: queryRecord.id,
        reportVersion,
        confidenceLabel: params.confidenceLabel,
        confidenceScore: params.confidenceScore,
        summary: params.summary,
        marketSizeUsd: params.marketSizeUsd || null,
        topExporterCountries: params.topExporters as any,
        topImporterCountries: params.topImporters as any,
        indiaContext: {
          highlights: params.indiaHighlights,
          tariffs: params.tariffHighlights,
          regulatory: params.regulatoryFlags,
          pricing: params.pricingHighlights,
          sourceNotes: params.sourceNotes
        } as any,
        generatedAt: params.generatedAt,
        freshUntil: params.freshUntil
      }
    });

    await prisma.productPediaReportSection.createMany({
      data: [
        {
          productPediaReportId: report.id,
          sectionKey: "source_notes",
          sectionPayload: params.sourceNotes as any,
          sourceLabel: params.sourceNotes[0]?.label || "SourceCentral brief",
          sourceTimestamp: params.generatedAt
        },
        {
          productPediaReportId: report.id,
          sectionKey: "pricing_highlights",
          sectionPayload: params.pricingHighlights as any,
          sourceLabel: "SourceCentral pricing notes",
          sourceTimestamp: params.generatedAt
        },
        {
          productPediaReportId: report.id,
          sectionKey: "tariff_context",
          sectionPayload: params.tariffHighlights as any,
          sourceLabel: "SourceCentral tariff desk",
          sourceTimestamp: params.generatedAt
        }
      ]
    });

    const storedSupplierMatches = params.supplierMatches.filter((match) =>
      match.listingId.startsWith("demo-") ? false : true
    );
    const listingOrganizations = storedSupplierMatches.length
      ? await prisma.productListing.findMany({
          where: {
            id: {
              in: storedSupplierMatches.map((match) => match.listingId)
            }
          },
          select: {
            id: true,
            organizationId: true
          }
        })
      : [];

    const organizationIdByListing = new Map(
      listingOrganizations.map((listing) => [listing.id, listing.organizationId])
    );

    if (organizationIdByListing.size > 0) {
      await prisma.supplierMatch.createMany({
        data: storedSupplierMatches
          .map((match, index) => {
            const supplierOrganizationId = organizationIdByListing.get(match.listingId);

            if (!supplierOrganizationId) {
              return null;
            }

            return {
              productPediaReportId: report.id,
              supplierOrganizationId,
              matchScore: Math.max(0.42, 0.95 - index * 0.08),
              matchReasonSummary: `${match.verificationTier} supplier match for ${params.productName}`
            };
          })
          .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
      });
    }

    return {
      reportId: report.id,
      reportVersion,
      searchCount: reportVersion
    };
  });

  if (prismaStats.source === "prisma") {
    return prismaStats.value;
  }

  const store = await readPreviewStore();
  const nowIso = params.generatedAt.toISOString();

  const queryRecord =
    store.productPediaQueries.find((entry) => entry.normalizedQuery === params.normalizedQuery) ||
    (() => {
      const created = {
        id: randomUUID(),
        buyerOrganizationId: params.session?.organizationId,
        rawQuery: params.query,
        normalizedQuery: params.normalizedQuery,
        parsedQueryType: params.searchType,
        resolvedHsCode: params.hsCode !== "Unresolved" ? params.hsCode : undefined,
        cacheKey: params.normalizedQuery,
        status: params.intelligenceMode,
        searchCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      store.productPediaQueries.push(created);
      return created;
    })();

  queryRecord.rawQuery = params.query;
  queryRecord.parsedQueryType = params.searchType;
  queryRecord.resolvedHsCode = params.hsCode !== "Unresolved" ? params.hsCode : undefined;
  queryRecord.status = params.intelligenceMode;
  queryRecord.searchCount += 1;
  queryRecord.updatedAt = nowIso;

  const existingReport = store.productPediaReports.find(
    (entry) => entry.productPediaQueryId === queryRecord.id
  );
  const reportVersion = (existingReport?.reportVersion || 0) + 1;

  const placeholderReport = {
    query: params.query,
    normalizedQuery: params.normalizedQuery,
    searchType: params.searchType,
    productName: params.productName,
    hsCode: params.hsCode,
    summary: params.summary,
    reportVersion,
    intelligenceMode: params.intelligenceMode,
    intelligenceModeLabel: toIntelligenceModeLabel(params.intelligenceMode),
    sourceMixLabel: toSourceMixLabel(params.intelligenceMode, params.supplierMatches.length),
    freshnessState: resolveFreshnessState(params.freshUntil, params.generatedAt),
    freshnessLabel: `Fresh through ${formatDateLabel(params.freshUntil) || params.freshUntil.toISOString()}`,
    generatedAtLabel: formatRelativeDateLabel(params.generatedAt),
    freshUntilLabel: formatDateLabel(params.freshUntil) || params.freshUntil.toISOString(),
    searchCountLabel: toSearchCountLabel(queryRecord.searchCount),
    supplierMatchCountLabel: toSupplierMatchCountLabel(params.supplierMatches.length),
    lastSearchedLabel: formatRelativeDateLabel(params.generatedAt),
    marketSizeLabel: "",
    growthLabel: "",
    topExporterCountry: "",
    indiaExportRank: "",
    confidenceLabel: params.confidenceLabel,
    useCases: [],
    topExporters: [],
    topImporters: [],
    indiaHighlights: [],
    tariffHighlights: [],
    regulatoryFlags: [],
    pricingHighlights: [],
    sourceNotes: params.sourceNotes,
    relatedQueries: [],
    supplierMatches: params.supplierMatches,
    marketplaceHref: "/marketplace"
  } satisfies ProductPediaReportView;

  if (existingReport) {
    existingReport.reportVersion = reportVersion;
    existingReport.productName = params.productName;
    existingReport.hsCode = params.hsCode;
    existingReport.intelligenceMode = params.intelligenceMode;
    existingReport.generatedAt = nowIso;
    existingReport.freshUntil = params.freshUntil.toISOString();
    existingReport.report = placeholderReport;
  } else {
    store.productPediaReports.push({
      id: randomUUID(),
      productPediaQueryId: queryRecord.id,
      reportVersion,
      productName: params.productName,
      hsCode: params.hsCode,
      intelligenceMode: params.intelligenceMode,
      generatedAt: nowIso,
      freshUntil: params.freshUntil.toISOString(),
      report: placeholderReport
    });
  }

  await writePreviewStore(store);

  return {
    reportVersion,
    searchCount: queryRecord.searchCount
  };
}

export async function getProductPediaReport(
  query: string,
  session?: AppSession | null
): Promise<ProductPediaReportView | null> {
  const normalizedQuery = normalizeProductPediaQuery(query);

  if (!normalizedQuery) {
    return null;
  }

  const seed = resolveSeededTradeQuery(query);
  const detectedSearchType = detectSearchType(query);
  const resolvedSnapshotHsCode = seed?.hsCode || (detectedSearchType === "hs_code" ? query : undefined);

  await ensureTradeIntelligenceCoverage(resolvedSnapshotHsCode);

  const storedSnapshot = await getStoredTradeIntelligenceSnapshot(resolvedSnapshotHsCode);
  const storedPayload = storedSnapshot?.trade.payload || null;

  const listingFilters = storedPayload
    ? { hsCode: storedPayload.hsCode, query: storedPayload.productName }
    : seed
      ? { hsCode: seed.hsCode, query: seed.productName }
    : /^\d/.test(normalizedQuery)
      ? { hsCode: normalizedQuery }
      : { query };

  const listings = await getMarketplaceListings(listingFilters);
  const supplierMatches: ProductPediaSupplierMatch[] = listings.slice(0, 6).map((listing) => ({
    listingId: listing.id,
    supplierName: listing.supplierName,
    title: listing.title,
    verificationTier: listing.verificationTier,
    priceLabel: listing.priceLabel,
    leadTimeLabel: listing.leadTimeLabel,
    marketplaceHref: listing.detailHref,
    location: listing.location
  }));

  const generatedAt = new Date();
  const searchType = storedPayload?.searchType || seed?.searchType || detectedSearchType;
  const intelligenceMode: ProductPediaIntelligenceMode = storedPayload || seed
    ? "seeded_trade_brief"
    : supplierMatches.length > 0
      ? "marketplace_match"
      : "exploratory";
  const freshUntil = storedSnapshot
    ? addDays(storedSnapshot.trade.snapshotMonth, storedPayload?.freshnessDays || 30)
    : seed
      ? addDays(new Date(seed.snapshotMonth), seed.freshnessDays)
      : addDays(generatedAt, supplierMatches.length > 0 ? 7 : 3);
  const freshnessState = resolveFreshnessState(freshUntil, generatedAt);
  const freshnessLabel =
    freshnessState === "stale"
      ? `Refresh needed. Last window ended ${formatDateLabel(freshUntil) || freshUntil.toISOString()}.`
      : freshnessState === "warming"
        ? `Refresh recommended before ${formatDateLabel(freshUntil) || freshUntil.toISOString()}.`
        : `Fresh through ${formatDateLabel(freshUntil) || freshUntil.toISOString()}.`;
  const productName = storedPayload?.productName || seed?.productName || titleCase(query) || "Unmapped product query";
  const hsCode = storedPayload?.hsCode || seed?.hsCode || listings[0]?.hsCode || "Unresolved";
  const sourceNotes = buildProductPediaSourceNotes({
    mode: intelligenceMode,
    query,
    seed,
    storedSnapshot,
    supplierMatchCount: supplierMatches.length,
    generatedAt
  });
  const confidenceScore = storedPayload?.confidenceScore || seed?.confidenceScore || (supplierMatches.length > 0 ? 0.58 : 0.33);
  const confidenceLabel = storedPayload?.confidenceLabel ||
    seed?.confidenceLabel ||
    (supplierMatches.length > 0
      ? "Low-medium confidence from marketplace similarity and HS-code proximity"
      : "Low confidence until this query is mapped into a structured trade brief");
  const relatedQueries = storedPayload?.relatedQueries.length
    ? storedPayload.relatedQueries
    : seed?.relatedQueries.length
      ? seed.relatedQueries
    : Array.from(
        new Set(
          [
            listings[0]?.hsCode,
            listings[0]?.category,
            listings[0]?.title,
            `${productName} supplier`,
            `${productName} india`
          ].filter((item): item is string => Boolean(item))
        )
      ).slice(0, 4);
  const marketplaceHref =
    supplierMatches[0]?.marketplaceHref ||
    (hsCode !== "Unresolved"
      ? `/marketplace?hs=${encodeURIComponent(hsCode)}`
      : `/marketplace?q=${encodeURIComponent(query)}`);

  const reportSeed = storedPayload
    ? {
        productName: storedPayload.productName,
        hsCode: storedPayload.hsCode,
        chemicalFormula: storedPayload.chemicalFormula,
        casNumber: storedPayload.casNumber,
        summary: storedPayload.summary,
        marketSizeLabel: storedPayload.marketSizeLabel,
        marketSizeUsd: storedPayload.marketSizeUsd,
        growthLabel: storedPayload.growthLabel,
        topExporterCountry: storedPayload.topExporterCountry,
        indiaExportRank: storedPayload.indiaExportRank,
        confidenceLabel: storedPayload.confidenceLabel,
        useCases: storedPayload.useCases,
        topExporters: storedPayload.topExporters,
        topImporters: storedPayload.topImporters,
        indiaHighlights: storedPayload.indiaHighlights,
        tariffHighlights: buildTariffHighlightsFromSnapshots(storedSnapshot?.tariffs || []),
        regulatoryFlags: storedPayload.regulatoryFlags,
        pricingHighlights: storedPayload.pricingHighlights
      }
    : seed
    ? {
        productName: seed.productName,
        hsCode: seed.hsCode,
        chemicalFormula: seed.chemicalFormula,
        casNumber: seed.casNumber,
        summary: seed.summary,
        marketSizeLabel: seed.marketSizeLabel,
        marketSizeUsd: seed.marketSizeUsd,
        growthLabel: seed.growthLabel,
        topExporterCountry: seed.topExporterCountry,
        indiaExportRank: seed.indiaExportRank,
        confidenceLabel: seed.confidenceLabel,
        useCases: seed.useCases,
        topExporters: seed.topExporters,
        topImporters: seed.topImporters,
        indiaHighlights: seed.indiaHighlights,
        tariffHighlights: seed.tariffHighlights,
        regulatoryFlags: seed.regulatoryFlags,
        pricingHighlights: seed.pricingHighlights
      }
    : {
        productName,
        hsCode,
        chemicalFormula: undefined,
        casNumber: undefined,
        summary:
          "This ProductPedia result is currently using marketplace-backed context because the query does not yet map to a structured trade brief. It still gives the buyer a usable path into supplier discovery and HS-code triangulation.",
        marketSizeLabel: "Coverage still being expanded",
        marketSizeUsd: undefined,
        growthLabel: supplierMatches.length > 0 ? "Signal available from marketplace activity" : "Awaiting mapped trade dataset",
        topExporterCountry: supplierMatches.length > 0 ? "Pending structured trade brief" : "Source data pending",
        indiaExportRank: supplierMatches.length > 0 ? "To be resolved with structured brief" : "Unresolved",
        confidenceLabel,
        useCases: ["Buyer discovery", "HS-code mapping", "Supplier handoff"],
        topExporters: [],
        topImporters: [],
        indiaHighlights: [
          "Marketplace matches are already available even before the query is mapped into a structured trade model.",
          "Every repeated search becomes a signal for which product brief ProductPedia should deepen next."
        ],
        tariffHighlights: [
          "Tariff and landed-cost detail unlock after the query is mapped into a structured intelligence brief."
        ],
        regulatoryFlags: [
          "Regulatory mapping is still pending for this query and should not be treated as complete sourcing advice."
        ],
        pricingHighlights: [
          listings[0]?.priceLabel || "Pricing context will deepen once ProductPedia has a mapped trade brief for this query."
        ]
      };

  const persistedStats = await persistProductPediaReport({
    query,
    normalizedQuery,
    searchType,
    productName: reportSeed.productName,
    hsCode: reportSeed.hsCode,
    intelligenceMode,
    confidenceLabel,
    confidenceScore,
    summary: reportSeed.summary,
    marketSizeUsd: reportSeed.marketSizeUsd,
    topExporters: reportSeed.topExporters,
    topImporters: reportSeed.topImporters,
    indiaHighlights: reportSeed.indiaHighlights,
    tariffHighlights: reportSeed.tariffHighlights,
    regulatoryFlags: reportSeed.regulatoryFlags,
    pricingHighlights: reportSeed.pricingHighlights,
    supplierMatches,
    sourceNotes,
    generatedAt,
    freshUntil,
    session
  });
  const saveState = await getBuyerProductPediaSaveState(session, {
    normalizedQuery,
    supplierMatches
  });
  const supplierMatchesWithState = supplierMatches.map((match) => ({
    ...match,
    isShortlisted: saveState.shortlistedListingIds.has(match.listingId)
  }));

  return {
    reportId: persistedStats.reportId,
    query,
    normalizedQuery,
    searchType,
    productName: reportSeed.productName,
    hsCode: reportSeed.hsCode,
    chemicalFormula: reportSeed.chemicalFormula,
    casNumber: reportSeed.casNumber,
    summary: reportSeed.summary,
    reportVersion: persistedStats.reportVersion,
    intelligenceMode,
    intelligenceModeLabel: toIntelligenceModeLabel(intelligenceMode),
    sourceMixLabel: toSourceMixLabel(intelligenceMode, supplierMatches.length),
    freshnessState,
    freshnessLabel,
    generatedAtLabel: formatRelativeDateLabel(generatedAt),
    freshUntilLabel: formatDateLabel(freshUntil) || freshUntil.toISOString(),
    searchCountLabel: toSearchCountLabel(persistedStats.searchCount),
    supplierMatchCountLabel: toSupplierMatchCountLabel(supplierMatches.length),
    lastSearchedLabel: formatRelativeDateLabel(generatedAt),
    marketSizeLabel: reportSeed.marketSizeLabel,
    growthLabel: reportSeed.growthLabel,
    topExporterCountry: reportSeed.topExporterCountry,
    indiaExportRank: reportSeed.indiaExportRank,
    confidenceLabel,
    useCases: reportSeed.useCases,
    topExporters: reportSeed.topExporters,
    topImporters: reportSeed.topImporters,
    indiaHighlights: reportSeed.indiaHighlights,
    tariffHighlights: reportSeed.tariffHighlights,
    regulatoryFlags: reportSeed.regulatoryFlags,
    pricingHighlights: reportSeed.pricingHighlights,
    sourceNotes,
    relatedQueries,
    supplierMatches: supplierMatchesWithState,
    marketplaceHref,
    isSavedByViewer: saveState.isSaved,
    savedAtLabel: saveState.savedAtLabel
  };
}

export async function getRecentProductPediaSearches(limit = 6): Promise<ProductPediaRecentSearch[]> {
  const prismaSearches = await withPrismaFallback(async (prisma) => {
    const reports = await prisma.productPediaReport.findMany({
      orderBy: {
        generatedAt: "desc"
      },
      take: Math.max(limit * 4, 12),
      include: {
        supplierMatches: {
          select: {
            id: true
          }
        },
        productPediaQuery: {
          select: {
            rawQuery: true,
            normalizedQuery: true,
            parsedQueryType: true,
            status: true,
            resolvedHsCode: {
              select: {
                code: true
              }
            },
            reports: {
              select: {
                id: true
              }
            }
          }
        }
      }
    });

    const latestByQuery = new Map<string, ProductPediaRecentSearch>();

    for (const report of reports) {
      if (latestByQuery.has(report.productPediaQueryId)) {
        continue;
      }

      const freshUntil = report.freshUntil || addDays(report.generatedAt, 7);
      const freshnessState = resolveFreshnessState(freshUntil, new Date());
      const freshnessLabel =
        freshnessState === "stale"
          ? `Refresh needed since ${formatDateLabel(freshUntil) || freshUntil.toISOString()}`
          : freshnessState === "warming"
            ? `Refresh soon by ${formatDateLabel(freshUntil) || freshUntil.toISOString()}`
            : `Fresh through ${formatDateLabel(freshUntil) || freshUntil.toISOString()}`;

      latestByQuery.set(report.productPediaQueryId, {
        query: report.productPediaQuery.rawQuery,
        normalizedQuery: report.productPediaQuery.normalizedQuery,
        productName: titleCase(report.productPediaQuery.rawQuery),
        hsCode: report.productPediaQuery.resolvedHsCode?.code || "Unresolved",
        searchType:
          report.productPediaQuery.parsedQueryType === QueryType.HS_CODE
            ? "hs_code"
            : report.productPediaQuery.parsedQueryType === QueryType.PRODUCT_NAME
              ? "product"
              : "generic",
        href: `/productpedia?q=${encodeURIComponent(report.productPediaQuery.rawQuery)}`,
        generatedAtLabel: formatRelativeDateLabel(report.generatedAt),
        freshnessLabel,
        searchCountLabel: toSearchCountLabel(report.productPediaQuery.reports.length),
        supplierMatchCountLabel: toSupplierMatchCountLabel(report.supplierMatches.length),
        intelligenceModeLabel: toIntelligenceModeLabel(
          (report.productPediaQuery.status as ProductPediaIntelligenceMode) || "exploratory"
        )
      });

      if (latestByQuery.size >= limit) {
        break;
      }
    }

    return Array.from(latestByQuery.values());
  });

  if (prismaSearches.source === "prisma") {
    return prismaSearches.value;
  }

  const store = await readPreviewStore();

  return store.productPediaQueries
    .slice()
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .slice(0, limit)
    .map((entry) => {
      const report = store.productPediaReports.find(
        (storedReport) => storedReport.productPediaQueryId === entry.id
      );
      const freshUntil = report ? new Date(report.freshUntil) : addDays(new Date(entry.updatedAt), 7);
      const freshnessState = resolveFreshnessState(freshUntil, new Date());
      const freshnessLabel =
        freshnessState === "stale"
          ? `Refresh needed since ${formatDateLabel(freshUntil) || freshUntil.toISOString()}`
          : freshnessState === "warming"
            ? `Refresh soon by ${formatDateLabel(freshUntil) || freshUntil.toISOString()}`
            : `Fresh through ${formatDateLabel(freshUntil) || freshUntil.toISOString()}`;

      return {
        query: entry.rawQuery,
        normalizedQuery: entry.normalizedQuery,
        productName: report?.productName || titleCase(entry.rawQuery),
        hsCode: report?.hsCode || entry.resolvedHsCode || "Unresolved",
        searchType: entry.parsedQueryType,
        href: `/productpedia?q=${encodeURIComponent(entry.rawQuery)}`,
        generatedAtLabel: formatRelativeDateLabel(entry.updatedAt),
        freshnessLabel,
        searchCountLabel: toSearchCountLabel(entry.searchCount),
        supplierMatchCountLabel: toSupplierMatchCountLabel(
          report?.report.supplierMatches.length || 0
        ),
        intelligenceModeLabel: toIntelligenceModeLabel(report?.intelligenceMode || "exploratory")
      } satisfies ProductPediaRecentSearch;
    });
}

export async function saveProductPediaBriefForSession(
  session: AppSession,
  input: {
    query: string;
    normalizedQuery: string;
    productName: string;
    hsCode?: string;
    intelligenceMode: ProductPediaIntelligenceMode;
    confidenceLabel?: string;
    summary: string;
    supplierMatchCount: number;
  }
): Promise<void> {
  if (session.role !== "buyer") {
    return;
  }

  const prismaResult = await withPrismaFallback(async (prisma) => {
    const buyerProfileId = await getBuyerProfileIdForSession(prisma, session);

    if (!buyerProfileId) {
      return;
    }

    await prisma.savedProductPediaBrief.upsert({
      where: {
        buyerProfileId_normalizedQuerySnapshot: {
          buyerProfileId,
          normalizedQuerySnapshot: input.normalizedQuery
        }
      },
      update: {
        querySnapshot: input.query,
        productNameSnapshot: input.productName,
        hsCodeSnapshot: input.hsCode || null,
        intelligenceMode: input.intelligenceMode,
        confidenceLabel: input.confidenceLabel || null,
        summarySnapshot: input.summary,
        supplierMatchCount: input.supplierMatchCount,
        generatedAtSnapshot: new Date()
      },
      create: {
        buyerProfileId,
        querySnapshot: input.query,
        normalizedQuerySnapshot: input.normalizedQuery,
        productNameSnapshot: input.productName,
        hsCodeSnapshot: input.hsCode || null,
        intelligenceMode: input.intelligenceMode,
        confidenceLabel: input.confidenceLabel || null,
        summarySnapshot: input.summary,
        supplierMatchCount: input.supplierMatchCount,
        generatedAtSnapshot: new Date()
      }
    });
  });

  if (prismaResult.source === "prisma") {
    return;
  }

  const store = await readPreviewStore();
  const now = new Date().toISOString();
  const existing = store.savedProductPediaBriefs.find(
    (entry) =>
      entry.buyerOrganizationId === session.organizationId &&
      entry.normalizedQuerySnapshot === input.normalizedQuery
  );

  if (existing) {
    existing.querySnapshot = input.query;
    existing.productNameSnapshot = input.productName;
    existing.hsCodeSnapshot = input.hsCode;
    existing.intelligenceMode = input.intelligenceMode;
    existing.confidenceLabel = input.confidenceLabel;
    existing.summarySnapshot = input.summary;
    existing.supplierMatchCount = input.supplierMatchCount;
    existing.generatedAtSnapshot = now;
    existing.updatedAt = now;
  } else {
    store.savedProductPediaBriefs.push({
      id: randomUUID(),
      buyerOrganizationId: session.organizationId,
      querySnapshot: input.query,
      normalizedQuerySnapshot: input.normalizedQuery,
      productNameSnapshot: input.productName,
      hsCodeSnapshot: input.hsCode,
      intelligenceMode: input.intelligenceMode,
      confidenceLabel: input.confidenceLabel,
      summarySnapshot: input.summary,
      supplierMatchCount: input.supplierMatchCount,
      generatedAtSnapshot: now,
      createdAt: now,
      updatedAt: now
    });
  }

  await writePreviewStore(store);
}

export async function saveProductPediaShortlistForSession(
  session: AppSession,
  input: {
    listingId: string;
    title: string;
    supplierName: string;
    hsCode?: string;
    verificationTier?: string;
    priceLabel?: string;
    leadTimeLabel?: string;
    marketplaceHref: string;
  }
): Promise<void> {
  if (session.role !== "buyer") {
    return;
  }

  const prismaResult = await withPrismaFallback(async (prisma) => {
    const buyerProfileId = await getBuyerProfileIdForSession(prisma, session);

    if (!buyerProfileId) {
      return;
    }

    await prisma.savedShortlistListing.upsert({
      where: {
        buyerProfileId_listingIdSnapshot: {
          buyerProfileId,
          listingIdSnapshot: input.listingId
        }
      },
      update: {
        titleSnapshot: input.title,
        supplierNameSnapshot: input.supplierName,
        hsCodeSnapshot: input.hsCode || null,
        verificationTierSnapshot: input.verificationTier || null,
        priceLabelSnapshot: input.priceLabel || null,
        leadTimeLabelSnapshot: input.leadTimeLabel || null,
        marketplaceHrefSnapshot: input.marketplaceHref
      },
      create: {
        buyerProfileId,
        listingIdSnapshot: input.listingId,
        titleSnapshot: input.title,
        supplierNameSnapshot: input.supplierName,
        hsCodeSnapshot: input.hsCode || null,
        verificationTierSnapshot: input.verificationTier || null,
        priceLabelSnapshot: input.priceLabel || null,
        leadTimeLabelSnapshot: input.leadTimeLabel || null,
        marketplaceHrefSnapshot: input.marketplaceHref
      }
    });
  });

  if (prismaResult.source === "prisma") {
    return;
  }

  const store = await readPreviewStore();
  const now = new Date().toISOString();
  const existing = store.savedShortlistListings.find(
    (entry) =>
      entry.buyerOrganizationId === session.organizationId &&
      entry.listingIdSnapshot === input.listingId
  );

  if (existing) {
    existing.titleSnapshot = input.title;
    existing.supplierNameSnapshot = input.supplierName;
    existing.hsCodeSnapshot = input.hsCode;
    existing.verificationTierSnapshot = input.verificationTier;
    existing.priceLabelSnapshot = input.priceLabel;
    existing.leadTimeLabelSnapshot = input.leadTimeLabel;
    existing.marketplaceHrefSnapshot = input.marketplaceHref;
    existing.updatedAt = now;
  } else {
    store.savedShortlistListings.push({
      id: randomUUID(),
      buyerOrganizationId: session.organizationId,
      listingIdSnapshot: input.listingId,
      titleSnapshot: input.title,
      supplierNameSnapshot: input.supplierName,
      hsCodeSnapshot: input.hsCode,
      verificationTierSnapshot: input.verificationTier,
      priceLabelSnapshot: input.priceLabel,
      leadTimeLabelSnapshot: input.leadTimeLabel,
      marketplaceHrefSnapshot: input.marketplaceHref,
      createdAt: now,
      updatedAt: now
    });
  }

  await writePreviewStore(store);
}

export async function importTradeIntelligenceCsvPack(input: {
  tradeCsvText?: string;
  tariffCsvText?: string;
  tradeFileName?: string;
  tariffFileName?: string;
  sourceLabel?: string;
  defaultSnapshotMonth?: string;
  defaultEffectiveDate?: string;
  notes?: string;
}): Promise<IntelligenceImportSummary> {
  const prisma = getPrismaClient();

  if (!prisma) {
    throw new Error("CSV intelligence imports require a configured database.");
  }

  const tradeRows = input.tradeCsvText
    ? parseTradeCsv(input.tradeCsvText, {
        defaultSourceLabel: input.sourceLabel,
        defaultSnapshotMonth: input.defaultSnapshotMonth
      })
    : [];
  const tariffRows = input.tariffCsvText
    ? parseTariffCsv(input.tariffCsvText, {
        defaultSourceLabel: input.sourceLabel,
        defaultEffectiveDate: input.defaultEffectiveDate
      })
    : [];

  if (tradeRows.length === 0 && tariffRows.length === 0) {
    throw new Error("Upload at least one trade or tariff CSV file.");
  }

  const uniqueHsCodes = Array.from(
    new Set([...tradeRows.map((row) => row.hsCode), ...tariffRows.map((row) => row.hsCode)])
  );
  const fileNames = [input.tradeFileName, input.tariffFileName].filter(
    (value): value is string => Boolean(value)
  );

  await prisma.$transaction(async (tx) => {
    const run = await tx.intelligenceRefreshRun.create({
      data: {
        triggerType: "csv_import",
        sourceLabel: input.sourceLabel || "Uploaded intelligence pack",
        status: "COMPLETED",
        notes: input.notes || null,
        fileNames,
        trackedHsCodes: uniqueHsCodes,
        tradeSnapshotCount: tradeRows.length,
        tariffSnapshotCount: tariffRows.length,
        uniqueHsCodeCount: uniqueHsCodes.length
      }
    });

    await upsertTradeSnapshotRows(tx, tradeRows, run.id);
    await upsertTariffSnapshotRows(tx, tariffRows, run.id);
  });

  return {
    tradeRows: tradeRows.length,
    tariffRows: tariffRows.length,
    uniqueHsCodes,
    fileNames
  };
}

export async function refreshTradeIntelligenceSnapshots(): Promise<AdminIntelligenceSnapshot> {
  return refreshTradeIntelligenceSnapshotsInPrisma();
}

export async function getAdminIntelligenceSnapshot(): Promise<AdminIntelligenceSnapshot> {
  const prisma = getPrismaClient();

  if (!prisma) {
    return buildSeededAdminIntelligenceSnapshot();
  }

  return buildAdminIntelligenceSnapshotFromPrisma(prisma);
}

export async function getAdminReviewSnapshot(): Promise<AdminReviewSnapshot> {
  const prismaSnapshot = await withPrismaFallback(async (prisma) => {
    const organizations = await prisma.organization.findMany({
      where: {
        type: {
          in: [OrganizationType.SUPPLIER, OrganizationType.DISTRIBUTOR]
        }
      },
      include: {
        supplierProfile: {
          include: {
            capabilities: true
          }
        },
        productListings: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });
    const intelligence = await getAdminIntelligenceSnapshot();

    return {
      intelligence,
      suppliers: organizations.map((organization) => ({
        organizationId: organization.id,
        organizationName: organization.displayName,
        verificationTier: toVerificationTierLabel(
          organization.supplierProfile?.verificationTier || "UNVERIFIED"
        ),
        profileCompletenessScore: organization.supplierProfile?.profileCompletenessScore || 0,
        searchable: organization.supplierProfile?.isSearchable || false,
        approved: organization.supplierProfile?.isApproved || false,
        primaryCategory: organization.supplierProfile?.capabilities[0]?.primaryCategories[0],
        hsCode: organization.supplierProfile?.capabilities[0]?.hsCodes[0],
        publicContact: organization.contactEmail || organization.contactPhone || undefined,
        listingCount: organization.productListings.length
      })) satisfies AdminSupplierReviewItem[],
      listings: organizations.flatMap((organization) =>
        organization.productListings.map((listing) => ({
          listingId: listing.id,
          title: listing.title,
          supplierOrganizationId: organization.id,
          supplierName: organization.displayName,
          category: organization.supplierProfile?.capabilities[0]?.primaryCategories[0] || "General",
          hsCode: listing.primaryHsCodeId || "Unmapped",
          status: listing.status,
          createdAtLabel: formatDateLabel(listing.createdAt) || "Recently created",
          priceLabel: formatPriceLabel(
            listing.priceMin ? Number(listing.priceMin) : undefined,
            listing.priceMax ? Number(listing.priceMax) : undefined,
            listing.priceCurrency || undefined,
            listing.priceUnit || undefined
          )
        }))
      ) satisfies AdminListingReviewItem[]
    } satisfies AdminReviewSnapshot;
  });

  if (prismaSnapshot.source === "prisma") {
    return prismaSnapshot.value;
  }

  const store = await readPreviewStore();

  return {
    intelligence: buildSeededAdminIntelligenceSnapshot(),
    suppliers: store.organizations
      .filter((organization) => organization.type !== "BUYER")
      .map((organization) => {
        const supplierProfile = store.supplierProfiles.find(
          (entry) => entry.organizationId === organization.id
        );
        const capability = store.supplierCapabilities.find(
          (entry) => entry.organizationId === organization.id
        );

        return {
          organizationId: organization.id,
          organizationName: organization.displayName,
          verificationTier: toVerificationTierLabel(supplierProfile?.verificationTier || "UNVERIFIED"),
          profileCompletenessScore: supplierProfile?.profileCompletenessScore || 0,
          searchable: supplierProfile?.searchable || false,
          approved: supplierProfile?.approved || false,
          primaryCategory: capability?.primaryCategory,
          hsCode: capability?.hsCode,
          publicContact: organization.contactEmail || organization.contactPhone,
          listingCount: store.productListings.filter((listing) => listing.organizationId === organization.id).length
        };
      }),
    listings: store.productListings.map((listing) => {
      const organization = store.organizations.find((entry) => entry.id === listing.organizationId);

      return {
        listingId: listing.id,
        title: listing.title,
        supplierOrganizationId: listing.organizationId,
        supplierName: organization?.displayName || "SourceCentral Supplier",
        category: listing.category,
        hsCode: listing.hsCode,
        status: listing.status,
        createdAtLabel: formatDateLabel(listing.createdAt) || "Recently created",
        priceLabel: formatPriceLabel(
          listing.priceMin,
          listing.priceMax,
          listing.priceCurrency,
          listing.priceUnit
        )
      };
    })
  };
}

export async function updateSupplierAdminDecision(input: {
  organizationId: string;
  decision: "approve" | "basic" | "hold";
}): Promise<void> {
  const prismaResult = await withPrismaFallback(async (prisma) => {
    const supplierProfile = await prisma.supplierProfile.findUnique({
      where: {
        organizationId: input.organizationId
      }
    });

    if (!supplierProfile) {
      return;
    }

    await prisma.supplierProfile.update({
      where: {
        id: supplierProfile.id
      },
      data: {
        isApproved: input.decision === "approve",
        isSearchable: input.decision !== "hold",
        verificationTier:
          input.decision === "approve"
            ? VerificationTier.VERIFIED
            : input.decision === "basic"
              ? VerificationTier.BASIC
              : VerificationTier.UNVERIFIED
      }
    });
  });

  if (prismaResult.source === "prisma") {
    return;
  }

  const store = await readPreviewStore();
  const supplierProfile = store.supplierProfiles.find(
    (entry) => entry.organizationId === input.organizationId
  );

  if (!supplierProfile) {
    return;
  }

  supplierProfile.approved = input.decision === "approve";
  supplierProfile.searchable = input.decision !== "hold";
  supplierProfile.verificationTier =
    input.decision === "approve"
      ? "VERIFIED"
      : input.decision === "basic"
        ? "BASIC"
        : "UNVERIFIED";
  supplierProfile.updatedAt = new Date().toISOString();

  await writePreviewStore(store);
}

export async function updateListingAdminDecision(input: {
  listingId: string;
  decision: "publish" | "pause" | "archive";
}): Promise<void> {
  const prismaResult = await withPrismaFallback(async (prisma) => {
    await prisma.productListing.update({
      where: {
        id: input.listingId
      },
      data: {
        status:
          input.decision === "publish"
            ? ListingStatus.PUBLISHED
            : input.decision === "pause"
              ? ListingStatus.PAUSED
              : ListingStatus.ARCHIVED
      }
    });
  });

  if (prismaResult.source === "prisma") {
    return;
  }

  const store = await readPreviewStore();
  const listing = store.productListings.find((entry) => entry.id === input.listingId);

  if (!listing) {
    return;
  }

  listing.status =
    input.decision === "publish"
      ? "PUBLISHED"
      : input.decision === "pause"
        ? "PAUSED"
        : "ARCHIVED";
  listing.updatedAt = new Date().toISOString();

  await writePreviewStore(store);
}

export async function getAccountDisplayBySession(session: AppSession): Promise<AppSession> {
  const prismaSession = await withPrismaFallback(async (prisma) => {
    const user = await prisma.user.findUnique({
      where: { id: session.userId }
    });
    const organization = await prisma.organization.findUnique({
      where: { id: session.organizationId }
    });

    if (!user || !organization) {
      return null;
    }

    return buildSession({
      userId: user.id,
      organizationId: organization.id,
      email: user.email,
      role: session.role,
      organizationName: organization.displayName,
      fullName: user.fullName,
      storageMode: "prisma"
    });
  });

  if (prismaSession.source === "prisma") {
    return prismaSession.value || session;
  }

  return session;
}
