import type { PlatformRole } from "@/lib/domain/enums";
import type { SupplierProfileDraft } from "@/lib/domain/profile";

export type PersistenceMode = "prisma" | "file" | "preview";

export type AppSession = {
  userId: string;
  organizationId: string;
  email: string;
  role: PlatformRole;
  organizationName: string;
  fullName: string;
  storageMode: PersistenceMode;
};

export type RegisterAccountInput = {
  role: PlatformRole;
  fullName: string;
  legalName: string;
  email: string;
  country: string;
  businessCategory: string;
  password: string;
};

export type CreateListingInput = {
  title: string;
  description: string;
  category: string;
  hsCode: string;
  priceMin?: string;
  priceMax?: string;
  priceCurrency: string;
  priceUnit: string;
  moq: string;
  moqUnit: string;
  leadTimeDays: string;
  incoterm: string;
  paymentTerm: string;
  availabilityStatus: string;
  exportMarkets: string[];
  portsOfShipment: string[];
  monthlyCapacity?: string;
  monthlyCapacityUnit?: string;
  imageUrl?: string;
};

export type SupplierProfileSnapshot = {
  organizationName: string;
  role: PlatformRole;
  businessCategory?: string;
  draft: SupplierProfileDraft;
  completenessScore: number;
  verificationStage: string;
  searchable: boolean;
};

export type MarketplaceListingSummary = {
  id: string;
  source: "stored" | "demo";
  title: string;
  description: string;
  category: string;
  hsCode: string;
  priceLabel: string;
  moqLabel: string;
  leadTimeLabel: string;
  supplierName: string;
  verificationTier: string;
  exportMarkets: string[];
  location?: string;
  detailHref: string;
  createdAtLabel: string;
};

export type MarketplaceListingDetail = MarketplaceListingSummary & {
  priceMin?: number;
  priceMax?: number;
  priceCurrency?: string;
  priceUnit?: string;
  paymentTerm?: string;
  incoterm?: string;
  availabilityStatus?: string;
  monthlyCapacityLabel?: string;
  supplierProfileStatus?: string;
  supplierContact?: string;
  portsOfShipment?: string[];
  supplierOrganizationId?: string;
  rfqCount?: number;
};

export type CreateRfqInput = {
  listingId: string;
  quantity: string;
  quantityUnit: string;
  targetPrice?: string;
  targetPriceCurrency: string;
  deliveryDate?: string;
  destinationPort: string;
  incotermPreference?: string;
  certificationRequirements: string[];
  notes?: string;
};

export type CreateQuoteInput = {
  rfqId: string;
  price: string;
  currency: string;
  priceUnit: string;
  moq: string;
  moqUnit: string;
  leadTimeDays: string;
  incoterm: string;
  paymentTerm: string;
  notes?: string;
};

export type QuoteSnapshot = {
  id: string;
  supplierOrganizationId: string;
  supplierName: string;
  priceLabel: string;
  moqLabel: string;
  leadTimeLabel: string;
  incoterm?: string;
  paymentTerm?: string;
  notes?: string;
  createdAtLabel: string;
};

export type RfqSnapshot = {
  id: string;
  buyerOrganizationId: string;
  buyerOrganizationName: string;
  supplierOrganizationId: string;
  supplierName: string;
  productListingId?: string;
  productTitle: string;
  quantityLabel: string;
  targetPriceLabel?: string;
  destinationPort?: string;
  deliveryDateLabel?: string;
  status: string;
  notes?: string;
  certificationRequirements: string[];
  createdAtLabel: string;
  quotes: QuoteSnapshot[];
};

export type DashboardData = {
  role: PlatformRole;
  organizationName: string;
  buyerRfqs: RfqSnapshot[];
  supplierRfqs: RfqSnapshot[];
  savedBriefs: SavedProductPediaBriefSummary[];
  shortlistedListings: SavedShortlistListingSummary[];
};

export type ProductPediaSupplierMatch = {
  listingId: string;
  supplierName: string;
  title: string;
  verificationTier: string;
  priceLabel: string;
  leadTimeLabel: string;
  marketplaceHref: string;
  location?: string;
  isShortlisted?: boolean;
};

export type ProductPediaSearchType = "hs_code" | "product" | "generic";

export type ProductPediaFreshnessState = "fresh" | "warming" | "stale";

export type ProductPediaIntelligenceMode =
  | "seeded_trade_brief"
  | "marketplace_match"
  | "exploratory";

export type ProductPediaSourceNote = {
  label: string;
  detail: string;
  freshnessLabel: string;
};

export type ProductPediaReportView = {
  reportId?: string;
  query: string;
  normalizedQuery: string;
  searchType: ProductPediaSearchType;
  productName: string;
  hsCode: string;
  chemicalFormula?: string;
  casNumber?: string;
  summary: string;
  reportVersion: number;
  intelligenceMode: ProductPediaIntelligenceMode;
  intelligenceModeLabel: string;
  sourceMixLabel: string;
  freshnessState: ProductPediaFreshnessState;
  freshnessLabel: string;
  generatedAtLabel: string;
  freshUntilLabel: string;
  searchCountLabel: string;
  supplierMatchCountLabel: string;
  lastSearchedLabel: string;
  marketSizeLabel: string;
  growthLabel: string;
  topExporterCountry: string;
  indiaExportRank: string;
  confidenceLabel: string;
  useCases: string[];
  topExporters: Array<{ country: string; value: string; share: string }>;
  topImporters: Array<{ country: string; value: string; share: string }>;
  indiaHighlights: string[];
  tariffHighlights: string[];
  regulatoryFlags: string[];
  pricingHighlights: string[];
  sourceNotes: ProductPediaSourceNote[];
  relatedQueries: string[];
  supplierMatches: ProductPediaSupplierMatch[];
  marketplaceHref: string;
  isSavedByViewer?: boolean;
  savedAtLabel?: string;
};

export type ProductPediaRecentSearch = {
  query: string;
  normalizedQuery: string;
  productName: string;
  hsCode: string;
  searchType: ProductPediaSearchType;
  href: string;
  generatedAtLabel: string;
  freshnessLabel: string;
  searchCountLabel: string;
  supplierMatchCountLabel: string;
  intelligenceModeLabel: string;
};

export type AdminIntelligenceSnapshot = {
  tradeSnapshotCount: number;
  tariffSnapshotCount: number;
  productCoverageCount: number;
  latestTradeRefreshLabel: string;
  latestTariffRefreshLabel: string;
  trackedHsCodes: string[];
  runCount: number;
  history: AdminIntelligenceHistoryItem[];
};

export type AdminIntelligenceHistoryItem = {
  id: string;
  triggerTypeLabel: string;
  sourceLabel: string;
  status: string;
  notes?: string;
  fileNames: string[];
  trackedHsCodes: string[];
  tradeSnapshotCount: number;
  tariffSnapshotCount: number;
  uniqueHsCodeCount: number;
  createdAtLabel: string;
};

export type AdminSupplierReviewItem = {
  organizationId: string;
  organizationName: string;
  verificationTier: string;
  profileCompletenessScore: number;
  searchable: boolean;
  approved: boolean;
  primaryCategory?: string;
  hsCode?: string;
  publicContact?: string;
  listingCount: number;
};

export type AdminListingReviewItem = {
  listingId: string;
  title: string;
  supplierOrganizationId: string;
  supplierName: string;
  category: string;
  hsCode: string;
  status: string;
  createdAtLabel: string;
  priceLabel: string;
};

export type AdminReviewSnapshot = {
  intelligence: AdminIntelligenceSnapshot;
  suppliers: AdminSupplierReviewItem[];
  listings: AdminListingReviewItem[];
};

export type SavedProductPediaBriefSummary = {
  id: string;
  query: string;
  normalizedQuery: string;
  productName: string;
  hsCode?: string;
  intelligenceModeLabel: string;
  confidenceLabel?: string;
  summary: string;
  supplierMatchCountLabel: string;
  savedAtLabel: string;
  href: string;
};

export type SavedShortlistListingSummary = {
  id: string;
  listingId: string;
  title: string;
  supplierName: string;
  hsCode?: string;
  verificationTier?: string;
  priceLabel?: string;
  leadTimeLabel?: string;
  savedAtLabel: string;
  href: string;
};
