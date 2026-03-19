import type { ProductPediaSearchType } from "@/lib/data/types";

export type DemoTariffSnapshotSeed = {
  destination: string;
  effectiveDate: string;
  sourceLabel: string;
  summary: string;
  dutyLabel: string;
  landedCostNotes: string[];
  documentationNotes: string[];
};

export type DemoTradeIntelligenceSeed = {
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
  tariffHighlights: string[];
  regulatoryFlags: string[];
  pricingHighlights: string[];
  relatedQueries: string[];
  snapshotMonth: string;
  sourceLabel: string;
  freshnessDays: number;
  tariffSnapshots: DemoTariffSnapshotSeed[];
};

export const seededTradeIntelligence: DemoTradeIntelligenceSeed[] = [
  {
    aliases: ["sodium bicarbonate", "baking soda", "2836.30", "nahco3"],
    searchType: "hs_code",
    productName: "Sodium Bicarbonate",
    hsCode: "2836.30",
    chemicalFormula: "NaHCO3",
    casNumber: "144-55-8",
    summary:
      "Sodium bicarbonate is a high-volume specialty chemical used across food processing, detergents, flue gas treatment, and pharma-adjacent manufacturing. India’s strength is in export-ready industrial and food-grade supply with flexible MOQs and improving compliance depth.",
    marketSizeLabel: "USD 2.1B global trade",
    marketSizeUsd: 2100000000,
    growthLabel: "5Y CAGR 4.8%",
    topExporterCountry: "China",
    indiaExportRank: "#4 exporter",
    confidenceLabel: "High confidence from seeded trade and price context",
    confidenceScore: 0.89,
    useCases: ["Food Processing", "Detergents", "Emission Control", "Pharma Intermediates"],
    topExporters: [
      { country: "China", value: "USD 620M", share: "29%" },
      { country: "USA", value: "USD 280M", share: "13%" },
      { country: "Turkey", value: "USD 225M", share: "11%" },
      { country: "India", value: "USD 170M", share: "8%" }
    ],
    topImporters: [
      { country: "USA", value: "USD 300M", share: "14%" },
      { country: "Brazil", value: "USD 170M", share: "8%" },
      { country: "Saudi Arabia", value: "USD 140M", share: "7%" },
      { country: "Italy", value: "USD 122M", share: "6%" }
    ],
    indiaHighlights: [
      "Strong export cluster around Ankleshwar and Gujarat chemicals belt",
      "Buyers often use India for diversification away from China-heavy exposure",
      "Mid-sized suppliers can be competitive on flexibility and batch customization"
    ],
    tariffHighlights: [
      "Tariff outcomes vary sharply by destination market, but India often wins when anti-dumping exposure is lower than China alternatives",
      "Freight plus purity specification tends to matter as much as nominal MFN tariff"
    ],
    regulatoryFlags: ["REACH for EU buyers", "Food-grade documentation where applicable", "COA and batch traceability"],
    pricingHighlights: [
      "Indicative India range: USD 180-235 / MT",
      "Landed cost sensitivity highest on freight and packaging format"
    ],
    relatedQueries: ["Food grade sodium bicarbonate", "Industrial sodium bicarbonate", "144-55-8"],
    snapshotMonth: "2026-02-01T00:00:00.000Z",
    sourceLabel: "SourceCentral chemicals trade desk",
    freshnessDays: 30,
    tariffSnapshots: [
      {
        destination: "USA",
        effectiveDate: "2026-02-10T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "USA demand remains resilient for diversified sodium bicarbonate sourcing, with buyers prioritizing documentation and freight stability.",
        dutyLabel: "MFN tariff context: low-single-digit range depending on grade and destination use",
        landedCostNotes: [
          "Packaging density and inland haulage drive more landed-cost variance than duty alone.",
          "Food-grade buyers usually benchmark COA responsiveness alongside nominal freight."
        ],
        documentationNotes: ["COA", "Food-grade declarations where applicable", "Lot traceability"]
      },
      {
        destination: "Brazil",
        effectiveDate: "2026-02-10T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "Brazil buyers remain cost-sensitive but value India as a diversification lane for chemical inputs.",
        dutyLabel: "Tariff friction is moderate and often outweighed by freight timing and packaging format",
        landedCostNotes: [
          "Container timing and discharge-port congestion can outweigh nominal duty movement.",
          "Bulk buyers usually optimize palletization before price negotiations close."
        ],
        documentationNotes: ["Packing list", "Certificate of origin", "Product specification sheet"]
      },
      {
        destination: "Italy",
        effectiveDate: "2026-02-10T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "EU buyers focus on regulatory readiness and batch consistency more than headline ex-works pricing.",
        dutyLabel: "EU landed-cost competitiveness depends heavily on compliance readiness and freight discipline",
        landedCostNotes: [
          "REACH-related preparedness affects sourcing speed.",
          "Purity tolerance and documentation completeness change buyer confidence faster than minor price moves."
        ],
        documentationNotes: ["REACH readiness", "COA", "Batch traceability records"]
      }
    ]
  },
  {
    aliases: ["flanges", "stainless steel flanges", "7307.91", "weld neck flange"],
    searchType: "hs_code",
    productName: "Stainless Steel Weld Neck Flanges",
    hsCode: "7307.91",
    summary:
      "Stainless steel flanges sit inside an engineering procurement workflow where certification, dimensional tolerance, metallurgy, and delivery reliability matter more than list price alone. India’s cluster advantage is strongest in Rajkot and western engineering supply chains.",
    marketSizeLabel: "USD 3.8B global trade",
    marketSizeUsd: 3800000000,
    growthLabel: "5Y CAGR 6.3%",
    topExporterCountry: "China",
    indiaExportRank: "#6 exporter",
    confidenceLabel: "Medium-high confidence from seeded engineering trade context",
    confidenceScore: 0.82,
    useCases: ["Oil and Gas", "Process Equipment", "Industrial Piping", "EPC Procurement"],
    topExporters: [
      { country: "China", value: "USD 1.1B", share: "31%" },
      { country: "Germany", value: "USD 420M", share: "12%" },
      { country: "Italy", value: "USD 355M", share: "10%" },
      { country: "India", value: "USD 210M", share: "6%" }
    ],
    topImporters: [
      { country: "USA", value: "USD 520M", share: "15%" },
      { country: "UAE", value: "USD 230M", share: "7%" },
      { country: "Saudi Arabia", value: "USD 215M", share: "6%" },
      { country: "Netherlands", value: "USD 180M", share: "5%" }
    ],
    indiaHighlights: [
      "Rajkot and western India clusters support machining and forged-component specialization",
      "Buyers usually compare India on documentation strength, MOQ flexibility, and delivery reliability",
      "Qualification often depends on certification package and metallurgy assurance"
    ],
    tariffHighlights: [
      "Procurement decisions typically hinge on total landed cost plus standards compliance rather than nominal unit price alone",
      "Country-of-origin diversification can matter for buyers with China concentration"
    ],
    regulatoryFlags: ["ASME / DIN spec validation", "Mill test certificates", "Material traceability"],
    pricingHighlights: [
      "Indicative India range: USD 8.5-21 / unit",
      "Tolerance and grade drive variance more than raw steel benchmark alone"
    ],
    relatedQueries: ["ANSI weld neck flange", "Stainless pipe fitting", "ASME flange supplier"],
    snapshotMonth: "2026-01-01T00:00:00.000Z",
    sourceLabel: "SourceCentral engineering trade desk",
    freshnessDays: 45,
    tariffSnapshots: [
      {
        destination: "USA",
        effectiveDate: "2026-01-15T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "US flange buyers evaluate India against China and EU sources with strong emphasis on metallurgical documentation and project delivery risk.",
        dutyLabel: "Tariff exposure is only one component; project qualification and certification package carry equal weight",
        landedCostNotes: [
          "Project buyers score mill test package completeness early in the sourcing cycle.",
          "Freight timing matters for shutdown-driven procurement windows."
        ],
        documentationNotes: ["MTC", "ASME / DIN compliance file", "Heat number traceability"]
      },
      {
        destination: "UAE",
        effectiveDate: "2026-01-15T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "UAE and GCC buyers value India for delivery reliability, regional freight advantage, and documentation strength.",
        dutyLabel: "Regional landed-cost performance tends to be more favorable than Europe-based alternatives",
        landedCostNotes: [
          "Shorter transit windows can offset moderate unit-price premiums.",
          "Buyers often compare ex-stock readiness against made-to-order flexibility."
        ],
        documentationNotes: ["Certificate of origin", "Inspection records", "Packing and grade declaration"]
      },
      {
        destination: "Netherlands",
        effectiveDate: "2026-01-15T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "EU engineering buyers continue to weigh India for origin diversification if compliance confidence is strong.",
        dutyLabel: "Compliance readiness and documentation consistency shape landed-cost confidence more than nominal duty movement",
        landedCostNotes: [
          "European buyers penalize unclear traceability faster than small freight deltas.",
          "Dimensional tolerance discipline improves repeat-order odds."
        ],
        documentationNotes: ["EN / project specification file", "Traceability records", "Inspection report"]
      }
    ]
  },
  {
    aliases: ["industrial enzyme", "enzyme blend", "3507.90", "textile enzyme"],
    searchType: "product",
    productName: "Industrial Enzyme Blend",
    hsCode: "3507.90",
    summary:
      "Industrial enzymes in textile processing are a quality-sensitive sourcing category where formulation consistency, temperature behavior, and application support matter. India’s advantage is specialized batch production and textile-cluster proximity.",
    marketSizeLabel: "USD 1.4B global trade",
    marketSizeUsd: 1400000000,
    growthLabel: "5Y CAGR 7.1%",
    topExporterCountry: "Denmark",
    indiaExportRank: "#8 exporter",
    confidenceLabel: "Medium confidence from seeded sector context and cluster mapping",
    confidenceScore: 0.74,
    useCases: ["Textile Processing", "Bio-polishing", "Desizing", "Industrial Finishing"],
    topExporters: [
      { country: "Denmark", value: "USD 320M", share: "23%" },
      { country: "USA", value: "USD 210M", share: "15%" },
      { country: "China", value: "USD 185M", share: "13%" },
      { country: "India", value: "USD 95M", share: "7%" }
    ],
    topImporters: [
      { country: "Bangladesh", value: "USD 150M", share: "11%" },
      { country: "Turkey", value: "USD 130M", share: "9%" },
      { country: "Vietnam", value: "USD 120M", share: "8%" },
      { country: "Indonesia", value: "USD 105M", share: "7%" }
    ],
    indiaHighlights: [
      "Textile-linked production hubs allow faster sample feedback cycles",
      "Batch customization and formulation support are often stronger differentiators than scale",
      "Buyers usually request technical application notes before full qualification"
    ],
    tariffHighlights: [
      "Tariff impact is meaningful, but performance validation and repeatability are usually bigger buying constraints",
      "Freight sensitivity is moderate relative to specialty chemical categories with heavier packaging"
    ],
    regulatoryFlags: ["MSDS", "Application notes", "Batch consistency documentation"],
    pricingHighlights: [
      "Indicative India range: USD 4.8-6.1 / KG",
      "Sampling and pilot validation often precede commercial order"
    ],
    relatedQueries: ["Textile enzyme", "Desizing enzyme", "Industrial enzyme hs code"],
    snapshotMonth: "2026-02-01T00:00:00.000Z",
    sourceLabel: "SourceCentral specialty ingredients desk",
    freshnessDays: 21,
    tariffSnapshots: [
      {
        destination: "Bangladesh",
        effectiveDate: "2026-02-12T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "Bangladesh mills value India for shorter feedback loops and technical application support on textile enzymes.",
        dutyLabel: "Regional tariff pressure is manageable when sample-to-scale conversion is fast",
        landedCostNotes: [
          "Technical support speed often outweighs small duty differences.",
          "Smaller packaging formats improve pilot acceptance rates."
        ],
        documentationNotes: ["MSDS", "Application note", "Batch consistency sheet"]
      },
      {
        destination: "Turkey",
        effectiveDate: "2026-02-12T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "Turkey buyers weigh India on formulation consistency and application support more than on lowest unit price.",
        dutyLabel: "Commercial competitiveness depends on performance claims and technical validation",
        landedCostNotes: [
          "Pilot batch success improves commercial close rates.",
          "Freight cost is relevant but secondary to repeatability and process fit."
        ],
        documentationNotes: ["MSDS", "Technical data sheet", "Usage recommendation note"]
      },
      {
        destination: "Vietnam",
        effectiveDate: "2026-02-12T00:00:00.000Z",
        sourceLabel: "SourceCentral tariff desk",
        summary: "Vietnam buyers increasingly compare India for specialty enzyme customization and regional supply responsiveness.",
        dutyLabel: "Tariff burden remains secondary to formulation fit and documentation quality",
        landedCostNotes: [
          "Stable temperature-performance behavior matters in mill qualification.",
          "Lead-time certainty improves conversion from sample to commercial order."
        ],
        documentationNotes: ["MSDS", "Application support note", "Pilot sample record"]
      }
    ]
  }
];
