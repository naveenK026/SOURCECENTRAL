import type { MarketplaceListingDetail } from "@/lib/data/types";

type GeoProfile = {
  location: string;
  supplierPrefix: string;
  exportMarkets: string[];
  portsOfShipment: string[];
  contactPrefix: string;
  priceFactor: number;
  leadTimeOffset: number;
  capacityFactor: number;
};

type VariantProfile = {
  titleSuffix: string;
  listLabel: string;
  verificationTier: string;
  paymentTerm: string;
  incoterm: string;
  availabilityStatus: string;
  priceFactor: number;
  priceSpread: number;
  leadShift: number;
  capacityFactor: number;
  descriptionSuffix: string;
  supplierProfileStatus: string;
};

type ClusterSpec = {
  slug: string;
  category: string;
  hsCode: string;
  titleBase: string;
  supplierSuffix: string;
  description: string;
  basePriceMin: number;
  basePriceMax: number;
  priceCurrency: string;
  priceUnit: string;
  moq: string;
  moqUnit: string;
  leadTimeDays: number;
  monthlyCapacity: number;
  monthlyCapacityUnit: string;
  createdAtLabel: string;
};

const geoProfiles: GeoProfile[] = [
  {
    location: "Ankleshwar, Gujarat",
    supplierPrefix: "Ankleshwar",
    exportMarkets: ["UAE", "Saudi Arabia", "Italy", "Turkey"],
    portsOfShipment: ["Mundra", "Kandla", "Nhava Sheva"],
    contactPrefix: "exports",
    priceFactor: 1,
    leadTimeOffset: -1,
    capacityFactor: 1.1
  },
  {
    location: "Navi Mumbai, Maharashtra",
    supplierPrefix: "Navi Mumbai",
    exportMarkets: ["USA", "Netherlands", "South Africa", "Australia"],
    portsOfShipment: ["Nhava Sheva", "JNPA", "Mumbai"],
    contactPrefix: "sales",
    priceFactor: 1.04,
    leadTimeOffset: 0,
    capacityFactor: 1
  },
  {
    location: "Coimbatore, Tamil Nadu",
    supplierPrefix: "Coimbatore",
    exportMarkets: ["Bangladesh", "Vietnam", "Indonesia", "Malaysia"],
    portsOfShipment: ["Chennai", "Tuticorin", "Ennore"],
    contactPrefix: "trade",
    priceFactor: 0.98,
    leadTimeOffset: 1,
    capacityFactor: 0.92
  },
  {
    location: "Ludhiana, Punjab",
    supplierPrefix: "Ludhiana",
    exportMarkets: ["USA", "UAE", "UK", "Canada"],
    portsOfShipment: ["Mundra", "ICD Dadri", "Delhi Air Cargo"],
    contactPrefix: "commercial",
    priceFactor: 0.96,
    leadTimeOffset: 2,
    capacityFactor: 0.85
  },
  {
    location: "Jaipur, Rajasthan",
    supplierPrefix: "Jaipur",
    exportMarkets: ["Spain", "France", "UAE", "South Korea"],
    portsOfShipment: ["Mundra", "Kandla", "Jaipur ICD"],
    contactPrefix: "orders",
    priceFactor: 1.02,
    leadTimeOffset: 3,
    capacityFactor: 0.8
  }
];

const variantProfiles: VariantProfile[] = [
  {
    titleSuffix: "Export Lot",
    listLabel: "export lot",
    verificationTier: "Verified",
    paymentTerm: "T/T",
    incoterm: "FOB",
    availabilityStatus: "Made to Order",
    priceFactor: 0.96,
    priceSpread: 0.09,
    leadShift: -2,
    capacityFactor: 0.95,
    descriptionSuffix: "Optimized for repeat export shipments and quicker qualification.",
    supplierProfileStatus: "Verified export program with repeat shipment readiness"
  },
  {
    titleSuffix: "OEM Supply",
    listLabel: "oem supply",
    verificationTier: "Basic",
    paymentTerm: "L/C",
    incoterm: "EXW",
    availabilityStatus: "Made to Order",
    priceFactor: 1,
    priceSpread: 0.08,
    leadShift: 0,
    capacityFactor: 1,
    descriptionSuffix: "Structured for buyer-side technical matching and flexible MOQ handling.",
    supplierProfileStatus: "OEM program with documentation support"
  },
  {
    titleSuffix: "Bulk Contract",
    listLabel: "bulk contract",
    verificationTier: "Trusted",
    paymentTerm: "Advance",
    incoterm: "CIF",
    availabilityStatus: "In Stock",
    priceFactor: 1.04,
    priceSpread: 0.11,
    leadShift: 4,
    capacityFactor: 1.4,
    descriptionSuffix: "Designed for negotiated annual contracts and recurring container loads.",
    supplierProfileStatus: "Bulk contract allocation with recurring buyer slots"
  },
  {
    titleSuffix: "Private Label",
    listLabel: "private label",
    verificationTier: "Verified",
    paymentTerm: "T/T",
    incoterm: "DDP",
    availabilityStatus: "In Stock",
    priceFactor: 1.08,
    priceSpread: 0.1,
    leadShift: 1,
    capacityFactor: 0.9,
    descriptionSuffix: "Suitable for brand-led buyers needing packaging and documentation support.",
    supplierProfileStatus: "Private label and documentation package"
  },
  {
    titleSuffix: "Trial Batch",
    listLabel: "trial batch",
    verificationTier: "Basic",
    paymentTerm: "L/C",
    incoterm: "FCA",
    availabilityStatus: "Seasonal",
    priceFactor: 0.92,
    priceSpread: 0.07,
    leadShift: 6,
    capacityFactor: 0.7,
    descriptionSuffix: "Lower-entry lot for sampling, formulation, or vendor onboarding.",
    supplierProfileStatus: "Trial lots and seasonal allocation window"
  }
];

const clusters: ClusterSpec[] = [
  {
    slug: "sodium-bicarbonate",
    category: "Specialty Chemicals",
    hsCode: "2836.30",
    titleBase: "Sodium Bicarbonate",
    supplierSuffix: "FineChem Exports",
    description: "High-volume industrial and food-grade sodium bicarbonate for process buyers.",
    basePriceMin: 180,
    basePriceMax: 235,
    priceCurrency: "USD",
    priceUnit: "MT",
    moq: "25",
    moqUnit: "MT",
    leadTimeDays: 18,
    monthlyCapacity: 1200,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "soda-ash-light",
    category: "Specialty Chemicals",
    hsCode: "2836.20",
    titleBase: "Soda Ash Light",
    supplierSuffix: "Alkali Minerals Exports",
    description: "Low-impurity soda ash for glass, detergents, and water treatment buyers.",
    basePriceMin: 162,
    basePriceMax: 214,
    priceCurrency: "USD",
    priceUnit: "MT",
    moq: "30",
    moqUnit: "MT",
    leadTimeDays: 16,
    monthlyCapacity: 1800,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "caustic-soda-flakes",
    category: "Specialty Chemicals",
    hsCode: "2815.11",
    titleBase: "Caustic Soda Flakes",
    supplierSuffix: "Alkali Process Supply",
    description: "Industrial caustic soda for pulp, soap, and chemical processing lines.",
    basePriceMin: 340,
    basePriceMax: 425,
    priceCurrency: "USD",
    priceUnit: "MT",
    moq: "20",
    moqUnit: "MT",
    leadTimeDays: 14,
    monthlyCapacity: 1500,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "hydrogen-peroxide",
    category: "Specialty Chemicals",
    hsCode: "2847.00",
    titleBase: "Hydrogen Peroxide",
    supplierSuffix: "Oxidex Chemicals",
    description: "Stabilized peroxide for textile bleaching and paper applications.",
    basePriceMin: 290,
    basePriceMax: 365,
    priceCurrency: "USD",
    priceUnit: "MT",
    moq: "20",
    moqUnit: "MT",
    leadTimeDays: 17,
    monthlyCapacity: 1000,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "stainless-butt-weld-fittings",
    category: "Engineering Goods",
    hsCode: "7307.23",
    titleBase: "Stainless Steel Butt Weld Fittings",
    supplierSuffix: "FlowForge Components",
    description: "ASME-grade fittings for EPC and process piping programs.",
    basePriceMin: 6.5,
    basePriceMax: 16.5,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "200",
    moqUnit: "UNIT",
    leadTimeDays: 22,
    monthlyCapacity: 12000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "industrial-ball-valves",
    category: "Engineering Goods",
    hsCode: "8481.80",
    titleBase: "Industrial Ball Valves",
    supplierSuffix: "ValveWorks India",
    description: "Quarter-turn valves for utility, oil, and process lines.",
    basePriceMin: 14,
    basePriceMax: 38,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "150",
    moqUnit: "UNIT",
    leadTimeDays: 20,
    monthlyCapacity: 8000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "forged-fasteners",
    category: "Engineering Goods",
    hsCode: "7318.15",
    titleBase: "Forged Fasteners",
    supplierSuffix: "TorqueSteel Industries",
    description: "High-strength studs, bolts, and fasteners for infrastructure and OEM buyers.",
    basePriceMin: 0.18,
    basePriceMax: 0.65,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "5,000",
    moqUnit: "UNIT",
    leadTimeDays: 18,
    monthlyCapacity: 250000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "precision-gear-shafts",
    category: "Engineering Goods",
    hsCode: "8483.10",
    titleBase: "Precision Gear Shafts",
    supplierSuffix: "Apex Motion Parts",
    description: "Machined shafts and transmission parts for industrial equipment.",
    basePriceMin: 9,
    basePriceMax: 26,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "120",
    moqUnit: "UNIT",
    leadTimeDays: 21,
    monthlyCapacity: 6000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "cotton-yarn",
    category: "Textiles",
    hsCode: "5205.12",
    titleBase: "Combed Cotton Yarn",
    supplierSuffix: "Threadline Mills",
    description: "Carded and combed yarn for knitwear and weaving buyers.",
    basePriceMin: 2.1,
    basePriceMax: 3.2,
    priceCurrency: "USD",
    priceUnit: "KG",
    moq: "1,000",
    moqUnit: "KG",
    leadTimeDays: 15,
    monthlyCapacity: 320,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "denim-fabric",
    category: "Textiles",
    hsCode: "5209.42",
    titleBase: "Denim Fabric",
    supplierSuffix: "BlueWeave Textiles",
    description: "Mid-weight denim rolls for apparel and uniform programs.",
    basePriceMin: 3.4,
    basePriceMax: 5.8,
    priceCurrency: "USD",
    priceUnit: "METER",
    moq: "2,000",
    moqUnit: "METER",
    leadTimeDays: 19,
    monthlyCapacity: 180000,
    monthlyCapacityUnit: "METER",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "home-textile-linens",
    category: "Textiles",
    hsCode: "6302.22",
    titleBase: "Home Textile Linens",
    supplierSuffix: "LoomNest Home",
    description: "Table linen and bedding programs with cut-and-sew support.",
    basePriceMin: 1.8,
    basePriceMax: 4.4,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "1,500",
    moqUnit: "UNIT",
    leadTimeDays: 24,
    monthlyCapacity: 140000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "dehydrated-onion",
    category: "Food Ingredients",
    hsCode: "0712.20",
    titleBase: "Dehydrated Onion Flakes",
    supplierSuffix: "Harvest Spices",
    description: "Aseptic and dehydrated onion for seasonings and food processors.",
    basePriceMin: 1.6,
    basePriceMax: 2.7,
    priceCurrency: "USD",
    priceUnit: "KG",
    moq: "800",
    moqUnit: "KG",
    leadTimeDays: 12,
    monthlyCapacity: 75,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "turmeric-powder",
    category: "Food Ingredients",
    hsCode: "0910.30",
    titleBase: "Turmeric Powder",
    supplierSuffix: "GoldenRoot Foods",
    description: "Sorted turmeric powder with color and microbiology controls.",
    basePriceMin: 2.2,
    basePriceMax: 4.1,
    priceCurrency: "USD",
    priceUnit: "KG",
    moq: "600",
    moqUnit: "KG",
    leadTimeDays: 11,
    monthlyCapacity: 95,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "basmati-rice",
    category: "Food Ingredients",
    hsCode: "1006.30",
    titleBase: "Basmati Rice",
    supplierSuffix: "Rajgrain Exports",
    description: "Aged basmati for private-label and foodservice buyers.",
    basePriceMin: 520,
    basePriceMax: 745,
    priceCurrency: "USD",
    priceUnit: "MT",
    moq: "20",
    moqUnit: "MT",
    leadTimeDays: 18,
    monthlyCapacity: 2400,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "pet-preforms",
    category: "Packaging",
    hsCode: "3923.30",
    titleBase: "PET Preforms",
    supplierSuffix: "PackMold Solutions",
    description: "Beverage-grade preforms for bottling and FMCG packaging.",
    basePriceMin: 0.06,
    basePriceMax: 0.15,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "40,000",
    moqUnit: "UNIT",
    leadTimeDays: 13,
    monthlyCapacity: 2500000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "corrugated-packaging",
    category: "Packaging",
    hsCode: "4819.10",
    titleBase: "Corrugated Cartons",
    supplierSuffix: "BoxRiver Packaging",
    description: "Export-ready cartons and shipper boxes for e-commerce and industrial packaging.",
    basePriceMin: 0.42,
    basePriceMax: 1.2,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "2,000",
    moqUnit: "UNIT",
    leadTimeDays: 9,
    monthlyCapacity: 120000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "paracetamol-api",
    category: "Pharma",
    hsCode: "2924.29",
    titleBase: "Paracetamol API",
    supplierSuffix: "MediCore Synthetics",
    description: "Pharma intermediate supply for tablet manufacturers.",
    basePriceMin: 11,
    basePriceMax: 18,
    priceCurrency: "USD",
    priceUnit: "KG",
    moq: "500",
    moqUnit: "KG",
    leadTimeDays: 25,
    monthlyCapacity: 42,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "nutraceutical-blends",
    category: "Pharma",
    hsCode: "2106.90",
    titleBase: "Nutraceutical Blends",
    supplierSuffix: "WellSpring Ingredients",
    description: "Custom premixes for supplements and functional foods.",
    basePriceMin: 8.5,
    basePriceMax: 15.2,
    priceCurrency: "USD",
    priceUnit: "KG",
    moq: "250",
    moqUnit: "KG",
    leadTimeDays: 17,
    monthlyCapacity: 60,
    monthlyCapacityUnit: "MT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "handwoven-rugs",
    category: "Home & Decor",
    hsCode: "5702.42",
    titleBase: "Handwoven Rugs",
    supplierSuffix: "CraftWeave Exports",
    description: "Hand-knotted and tufted rugs for home decor importers.",
    basePriceMin: 18,
    basePriceMax: 42,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "120",
    moqUnit: "UNIT",
    leadTimeDays: 28,
    monthlyCapacity: 5000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  },
  {
    slug: "ceramic-tableware",
    category: "Home & Decor",
    hsCode: "6912.00",
    titleBase: "Ceramic Tableware",
    supplierSuffix: "ClayMosaic Studios",
    description: "Glazed ceramic bowls, mugs, and servingware for retail buyers.",
    basePriceMin: 1.2,
    basePriceMax: 4.8,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    moq: "1,000",
    moqUnit: "UNIT",
    leadTimeDays: 23,
    monthlyCapacity: 85000,
    monthlyCapacityUnit: "UNIT",
    createdAtLabel: "Curated expansion seed"
  }
];

function roundPrice(value: number): number {
  return Math.round(value * 10) / 10;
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

function buildDemoListing(cluster: ClusterSpec, geo: GeoProfile, variant: VariantProfile): MarketplaceListingDetail {
  const priceMin = roundPrice(cluster.basePriceMin * geo.priceFactor * variant.priceFactor);
  const priceMax = roundPrice(
    cluster.basePriceMax * geo.priceFactor * (variant.priceFactor + variant.priceSpread)
  );
  const leadTimeDays = Math.max(7, cluster.leadTimeDays + geo.leadTimeOffset + variant.leadShift);
  const monthlyCapacity = Math.max(
    1,
    Math.round(cluster.monthlyCapacity * geo.capacityFactor * variant.capacityFactor)
  );
  const title = `${cluster.titleBase} ${variant.titleSuffix}`;
  const supplierName = `${geo.supplierPrefix} ${cluster.supplierSuffix}`;

  return {
    id: `demo-${cluster.slug}-${variant.listLabel.replace(/\s+/g, "-")}-${geo.location
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}`,
    source: "demo",
    title,
    description: `${cluster.description} ${variant.descriptionSuffix}`,
    category: cluster.category,
    hsCode: cluster.hsCode,
    priceLabel: formatPriceLabel(priceMin, priceMax, cluster.priceCurrency, cluster.priceUnit),
    moqLabel: formatMoqLabel(cluster.moq, cluster.moqUnit),
    leadTimeLabel: formatLeadTimeLabel(leadTimeDays),
    supplierName,
    verificationTier: variant.verificationTier,
    exportMarkets: geo.exportMarkets,
    location: geo.location,
    detailHref: `/marketplace/product/demo-${cluster.slug}-${variant.listLabel
      .replace(/\s+/g, "-")
      .toLowerCase()}-${geo.location.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    createdAtLabel: `${cluster.createdAtLabel} · ${variant.listLabel}`,
    priceMin,
    priceMax,
    priceCurrency: cluster.priceCurrency,
    priceUnit: cluster.priceUnit,
    paymentTerm: variant.paymentTerm,
    incoterm: variant.incoterm,
    availabilityStatus: variant.availabilityStatus,
    monthlyCapacityLabel: `${monthlyCapacity} ${cluster.monthlyCapacityUnit} / month`,
    supplierProfileStatus: variant.supplierProfileStatus,
    supplierContact: `${geo.contactPrefix}@${cluster.slug}.example`,
    portsOfShipment: geo.portsOfShipment
  };
}

function buildClusterListings(cluster: ClusterSpec): MarketplaceListingDetail[] {
  return variantProfiles.map((variant, index) => buildDemoListing(cluster, geoProfiles[index], variant));
}

export const demoMarketplaceListings: MarketplaceListingDetail[] = [
  {
    id: "demo-sodium-bicarbonate",
    source: "demo",
    title: "Sodium Bicarbonate Industrial Grade",
    description:
      "Export-ready sodium bicarbonate for food processing, detergent, and flue gas treatment buyers.",
    category: "Specialty Chemicals",
    hsCode: "2836.30",
    priceLabel: "USD 180 - 235 / MT",
    moqLabel: "MOQ 25 MT",
    leadTimeLabel: "Lead time 18 days",
    supplierName: "Ankleshwar FineChem Exports",
    verificationTier: "Verified",
    exportMarkets: ["UAE", "Saudi Arabia", "Italy"],
    location: "Ankleshwar, Gujarat",
    detailHref: "/marketplace/product/demo-sodium-bicarbonate",
    createdAtLabel: "Curated launch seed",
    priceMin: 180,
    priceMax: 235,
    priceCurrency: "USD",
    priceUnit: "MT",
    paymentTerm: "T/T",
    incoterm: "FOB",
    availabilityStatus: "Made to Order",
    monthlyCapacityLabel: "1,200 MT / month",
    supplierProfileStatus: "Verified-ready profile with export history",
    supplierContact: "exports@ankleshwarfinechem.example",
    portsOfShipment: ["Mundra", "Nhava Sheva"]
  },
  {
    id: "demo-stainless-flanges",
    source: "demo",
    title: "Stainless Steel Weld Neck Flanges",
    description:
      "ASME and DIN-standard flanges built for oil and gas, process equipment, and EPC procurement teams.",
    category: "Engineering Goods",
    hsCode: "7307.91",
    priceLabel: "USD 8.5 - 21 / unit",
    moqLabel: "MOQ 300 UNIT",
    leadTimeLabel: "Lead time 24 days",
    supplierName: "Rajkot Flow Components",
    verificationTier: "Basic",
    exportMarkets: ["USA", "Netherlands", "Oman"],
    location: "Rajkot, Gujarat",
    detailHref: "/marketplace/product/demo-stainless-flanges",
    createdAtLabel: "Curated launch seed",
    priceMin: 8.5,
    priceMax: 21,
    priceCurrency: "USD",
    priceUnit: "UNIT",
    paymentTerm: "L/C",
    incoterm: "FOB",
    availabilityStatus: "Made to Order",
    monthlyCapacityLabel: "8,000 UNIT / month",
    supplierProfileStatus: "Basic trust layer with cluster-aligned production capability",
    supplierContact: "sales@rajkotflow.example",
    portsOfShipment: ["Mundra"]
  },
  {
    id: "demo-industrial-enzymes",
    source: "demo",
    title: "Industrial Enzyme Blend for Textile Processing",
    description:
      "Custom enzyme blend for bio-polishing and desizing with batch traceability and sample program support.",
    category: "Specialty Chemicals",
    hsCode: "3507.90",
    priceLabel: "USD 4.8 - 6.1 / KG",
    moqLabel: "MOQ 1,000 KG",
    leadTimeLabel: "Lead time 14 days",
    supplierName: "Coimbatore BioProcess Labs",
    verificationTier: "Verified",
    exportMarkets: ["Bangladesh", "Turkey", "Vietnam"],
    location: "Coimbatore, Tamil Nadu",
    detailHref: "/marketplace/product/demo-industrial-enzymes",
    createdAtLabel: "Curated launch seed",
    priceMin: 4.8,
    priceMax: 6.1,
    priceCurrency: "USD",
    priceUnit: "KG",
    paymentTerm: "Advance",
    incoterm: "EXW",
    availabilityStatus: "In Stock",
    monthlyCapacityLabel: "40 MT / month",
    supplierProfileStatus: "Verified-ready profile with compliance documentation",
    supplierContact: "trade@coimbatorebio.example",
    portsOfShipment: ["Chennai", "Tuticorin"]
  },
  ...clusters.flatMap(buildClusterListings)
];
