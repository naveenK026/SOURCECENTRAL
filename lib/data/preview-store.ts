import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import type {
  ProductPediaIntelligenceMode,
  ProductPediaReportView,
  ProductPediaSearchType
} from "@/lib/data/types";

type PreviewUser = {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: string;
  organizationId: string;
  status: string;
  country: string;
  createdAt: string;
  updatedAt: string;
};

type PreviewOrganization = {
  id: string;
  legalName: string;
  displayName: string;
  type: string;
  countryCode: string;
  businessCategory: string;
  contactEmail: string;
  contactPhone?: string;
  publicBio?: string;
  createdAt: string;
  updatedAt: string;
};

type PreviewSupplierProfile = {
  id: string;
  organizationId: string;
  verificationTier: string;
  profileCompletenessScore: number;
  searchable: boolean;
  approved: boolean;
  updatedAt: string;
};

type PreviewSupplierBusinessDetail = {
  organizationId: string;
  yearEstablished?: string;
  employeeRange?: string;
  exportExperience?: string;
  updatedAt: string;
};

type PreviewSupplierCapability = {
  organizationId: string;
  primaryCategory?: string;
  hsCode?: string;
  minimumOrderQuantity?: string;
  moqUnit?: string;
  leadTimeDays?: string;
  incoterm?: string;
  paymentTerm?: string;
  publicContact?: string;
  updatedAt: string;
};

type PreviewBuyerProfile = {
  organizationId: string;
  categoriesOfInterest: string[];
  createdAt: string;
  updatedAt: string;
};

type PreviewListing = {
  id: string;
  organizationId: string;
  title: string;
  description: string;
  category: string;
  hsCode: string;
  priceMin?: number;
  priceMax?: number;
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
  status: string;
  createdAt: string;
  updatedAt: string;
};

type PreviewRfq = {
  id: string;
  buyerOrganizationId: string;
  supplierOrganizationId: string;
  productListingId?: string;
  productNameSnapshot: string;
  quantity?: string;
  quantityUnit?: string;
  targetPrice?: number;
  targetPriceCurrency?: string;
  deliveryDate?: string;
  destinationPort?: string;
  incotermsPreference?: string;
  certificationRequirements: string[];
  notes?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type PreviewQuote = {
  id: string;
  rfqId: string;
  supplierOrganizationId: string;
  price?: number;
  currency?: string;
  priceUnit?: string;
  minimumOrderQuantity?: string;
  moqUnit?: string;
  leadTimeDays?: string;
  incoterm?: string;
  paymentTerm?: string;
  notes?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type PreviewProductPediaQuery = {
  id: string;
  buyerOrganizationId?: string;
  rawQuery: string;
  normalizedQuery: string;
  parsedQueryType: ProductPediaSearchType;
  resolvedHsCode?: string;
  cacheKey: string;
  status: string;
  searchCount: number;
  createdAt: string;
  updatedAt: string;
};

type PreviewProductPediaReport = {
  id: string;
  productPediaQueryId: string;
  reportVersion: number;
  productName: string;
  hsCode: string;
  intelligenceMode: ProductPediaIntelligenceMode;
  generatedAt: string;
  freshUntil: string;
  report: ProductPediaReportView;
};

type PreviewSavedProductPediaBrief = {
  id: string;
  buyerOrganizationId: string;
  querySnapshot: string;
  normalizedQuerySnapshot: string;
  productNameSnapshot: string;
  hsCodeSnapshot?: string;
  intelligenceMode: ProductPediaIntelligenceMode;
  confidenceLabel?: string;
  summarySnapshot?: string;
  supplierMatchCount: number;
  generatedAtSnapshot?: string;
  createdAt: string;
  updatedAt: string;
};

type PreviewSavedShortlistListing = {
  id: string;
  buyerOrganizationId: string;
  listingIdSnapshot: string;
  titleSnapshot: string;
  supplierNameSnapshot: string;
  hsCodeSnapshot?: string;
  verificationTierSnapshot?: string;
  priceLabelSnapshot?: string;
  leadTimeLabelSnapshot?: string;
  marketplaceHrefSnapshot: string;
  createdAt: string;
  updatedAt: string;
};

type PreviewIntelligenceRefreshRun = {
  id: string;
  triggerType: string;
  sourceLabel: string;
  status: string;
  notes?: string;
  fileNames: string[];
  trackedHsCodes: string[];
  tradeSnapshotCount: number;
  tariffSnapshotCount: number;
  uniqueHsCodeCount: number;
  createdAt: string;
};

export type PreviewStore = {
  users: PreviewUser[];
  organizations: PreviewOrganization[];
  buyerProfiles: PreviewBuyerProfile[];
  supplierProfiles: PreviewSupplierProfile[];
  supplierBusinessDetails: PreviewSupplierBusinessDetail[];
  supplierCapabilities: PreviewSupplierCapability[];
  productListings: PreviewListing[];
  rfqs: PreviewRfq[];
  quotes: PreviewQuote[];
  productPediaQueries: PreviewProductPediaQuery[];
  productPediaReports: PreviewProductPediaReport[];
  savedProductPediaBriefs: PreviewSavedProductPediaBrief[];
  savedShortlistListings: PreviewSavedShortlistListing[];
  intelligenceRefreshRuns: PreviewIntelligenceRefreshRun[];
};

const storePath = path.join(process.cwd(), ".data", "preview-store.json");

const initialStore: PreviewStore = {
  users: [],
  organizations: [],
  buyerProfiles: [],
  supplierProfiles: [],
  supplierBusinessDetails: [],
  supplierCapabilities: [],
  productListings: [],
  rfqs: [],
  quotes: [],
  productPediaQueries: [],
  productPediaReports: [],
  savedProductPediaBriefs: [],
  savedShortlistListings: [],
  intelligenceRefreshRuns: []
};

export async function readPreviewStore(): Promise<PreviewStore> {
  await mkdir(path.dirname(storePath), { recursive: true });

  try {
    const contents = await readFile(storePath, "utf8");
    return JSON.parse(contents) as PreviewStore;
  } catch {
    await writePreviewStore(initialStore);
    return initialStore;
  }
}

export async function writePreviewStore(store: PreviewStore): Promise<void> {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}
