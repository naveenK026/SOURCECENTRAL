import type { ProductPediaReportView } from "@/lib/data/types";
import { seededTradeIntelligence } from "@/lib/data/demo-trade-intelligence";

type ProductPediaSeed = Omit<
  ProductPediaReportView,
  | "query"
  | "normalizedQuery"
  | "reportVersion"
  | "intelligenceMode"
  | "intelligenceModeLabel"
  | "sourceMixLabel"
  | "freshnessState"
  | "freshnessLabel"
  | "generatedAtLabel"
  | "freshUntilLabel"
  | "searchCountLabel"
  | "supplierMatchCountLabel"
  | "lastSearchedLabel"
  | "sourceNotes"
  | "relatedQueries"
  | "supplierMatches"
  | "marketplaceHref"
> & {
  aliases: string[];
  snapshotMonth: string;
  sourceLabels: string[];
  freshnessDays: number;
  confidenceScore: number;
  relatedQueries: string[];
};

export const productPediaSeeds: ProductPediaSeed[] = seededTradeIntelligence.map((seed) => ({
  aliases: seed.aliases,
  searchType: seed.searchType,
  productName: seed.productName,
  hsCode: seed.hsCode,
  chemicalFormula: seed.chemicalFormula,
  casNumber: seed.casNumber,
  summary: seed.summary,
  marketSizeLabel: seed.marketSizeLabel,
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
  pricingHighlights: seed.pricingHighlights,
  snapshotMonth: seed.snapshotMonth,
  sourceLabels: [seed.sourceLabel, ...seed.tariffSnapshots.slice(0, 1).map((item) => item.sourceLabel)],
  freshnessDays: seed.freshnessDays,
  confidenceScore: seed.confidenceScore,
  relatedQueries: seed.relatedQueries
}));
