import type { ProductPediaSearchType } from "@/lib/data/types";

export type ParsedTradeCsvRow = {
  hsCode: string;
  sourceLabel: string;
  snapshotMonth: Date;
  payload: {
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
};

export type ParsedTariffCsvRow = {
  hsCode: string;
  destination: string;
  sourceLabel: string;
  effectiveDate: Date;
  payload: {
    summary: string;
    dutyLabel: string;
    landedCostNotes: string[];
    documentationNotes: string[];
  };
};

type ParseCsvOptions = {
  defaultSourceLabel?: string;
  defaultSnapshotMonth?: string;
  defaultEffectiveDate?: string;
};

type CsvRecord = Record<string, string>;

export function parseTradeCsv(
  csvText: string,
  options: ParseCsvOptions = {}
): ParsedTradeCsvRow[] {
  const records = parseCsvRecords(csvText);

  return records.map((record, index) => {
    const hsCode = cleanRequired(record, "hsCode", index, "trade");
    const productName = cleanRequired(record, "productName", index, "trade");
    const sourceLabel =
      fieldValue(record, "sourceLabel") || cleanValue(options.defaultSourceLabel) || "Uploaded trade desk";
    const snapshotMonth = parseMonthDate(
      fieldValue(record, "snapshotMonth") || options.defaultSnapshotMonth,
      index,
      "trade"
    );
    const searchType = parseSearchType(fieldValue(record, "searchType"), hsCode);
    const aliases = uniqueStrings([
      ...splitList(fieldValue(record, "aliases")),
      productName.toLowerCase(),
      normalizeHsCode(hsCode)
    ]);
    const relatedQueries = uniqueStrings([
      ...splitList(fieldValue(record, "relatedQueries")),
      normalizeHsCode(hsCode),
      productName,
      `${productName} india`
    ]);

    return {
      hsCode,
      sourceLabel,
      snapshotMonth,
      payload: {
        aliases,
        searchType,
        productName,
        hsCode,
        chemicalFormula: fieldValue(record, "chemicalFormula"),
        casNumber: fieldValue(record, "casNumber"),
        summary:
          fieldValue(record, "summary") ||
          `${productName} intelligence imported from CSV and ready for buyer lookup.`,
        marketSizeLabel: fieldValue(record, "marketSizeLabel") || "Imported intelligence snapshot",
        marketSizeUsd: parseNumber(fieldValue(record, "marketSizeUsd"), 0),
        growthLabel: fieldValue(record, "growthLabel") || "Growth context imported",
        topExporterCountry:
          fieldValue(record, "topExporterCountry") || "Top exporter imported via CSV",
        indiaExportRank: fieldValue(record, "indiaExportRank") || "Imported rank context",
        confidenceLabel:
          fieldValue(record, "confidenceLabel") || "Analyst-uploaded intelligence brief",
        confidenceScore: parseNumber(fieldValue(record, "confidenceScore"), 0.65),
        useCases: splitList(fieldValue(record, "useCases")),
        topExporters: parseCountryRows(fieldValue(record, "topExporters")),
        topImporters: parseCountryRows(fieldValue(record, "topImporters")),
        indiaHighlights: splitList(fieldValue(record, "indiaHighlights")),
        regulatoryFlags: splitList(fieldValue(record, "regulatoryFlags")),
        pricingHighlights: splitList(fieldValue(record, "pricingHighlights")),
        relatedQueries,
        freshnessDays: parseInteger(fieldValue(record, "freshnessDays"), 30),
        sourceLabel
      }
    };
  });
}

export function parseTariffCsv(
  csvText: string,
  options: ParseCsvOptions = {}
): ParsedTariffCsvRow[] {
  const records = parseCsvRecords(csvText);

  return records.map((record, index) => {
    const hsCode = cleanRequired(record, "hsCode", index, "tariff");
    const destination = cleanRequired(record, "destination", index, "tariff");
    const sourceLabel =
      fieldValue(record, "sourceLabel") || cleanValue(options.defaultSourceLabel) || "Uploaded tariff desk";
    const effectiveDate = parseDateValue(
      fieldValue(record, "effectiveDate") || options.defaultEffectiveDate,
      index,
      "tariff"
    );

    return {
      hsCode,
      destination,
      sourceLabel,
      effectiveDate,
      payload: {
        summary:
          fieldValue(record, "summary") ||
          `Tariff context for ${destination} imported from CSV for HS ${hsCode}.`,
        dutyLabel: fieldValue(record, "dutyLabel") || "Duty schedule imported",
        landedCostNotes: splitList(fieldValue(record, "landedCostNotes")),
        documentationNotes: splitList(fieldValue(record, "documentationNotes"))
      }
    };
  });
}

function parseCsvRecords(csvText: string): CsvRecord[] {
  const rows = parseCsvRows(csvText.trim());

  if (rows.length <= 1) {
    return [];
  }

  const headers = rows[0].map((header) => normalizeHeader(header));

  return rows.slice(1).flatMap((row) => {
    if (row.every((value) => !cleanValue(value))) {
      return [];
    }

    return [
      headers.reduce<CsvRecord>((record, header, index) => {
        record[header] = row[index] || "";
        return record;
      }, {})
    ];
  });
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentValue = "";
  let inQuotes = false;

  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index];
    const nextChar = csvText[index + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentValue += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }

      continue;
    }

    if (char === "," && !inQuotes) {
      currentRow.push(currentValue);
      currentValue = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") {
        index += 1;
      }

      currentRow.push(currentValue);
      rows.push(currentRow);
      currentRow = [];
      currentValue = "";
      continue;
    }

    currentValue += char;
  }

  currentRow.push(currentValue);
  rows.push(currentRow);

  return rows;
}

function normalizeHeader(value: string): string {
  return value.trim().replace(/^[\uFEFF]/, "").replace(/[\s_-]+/g, "").toLowerCase();
}

function cleanValue(value?: string): string | undefined {
  const cleaned = value?.trim();
  return cleaned ? cleaned : undefined;
}

function fieldValue(record: CsvRecord, name: string): string | undefined {
  return cleanValue(record[normalizeHeader(name)]);
}

function cleanRequired(record: CsvRecord, field: string, index: number, kind: string): string {
  const value = fieldValue(record, field);

  if (!value) {
    throw new Error(`Row ${index + 2} in ${kind} CSV is missing "${field}".`);
  }

  return field === "hsCode" ? normalizeHsCode(value) : value;
}

function splitList(value?: string): string[] {
  return (value || "")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseCountryRows(value?: string): Array<{ country: string; value: string; share: string }> {
  return (value || "")
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [country, metric, share] = item.split("::").map((part) => part.trim());

      if (!country) {
        return null;
      }

      return {
        country,
        value: metric || "Imported metric",
        share: share || "Share pending"
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
}

function parseSearchType(value: string | undefined, hsCode: string): ProductPediaSearchType {
  const normalized = cleanValue(value)?.toLowerCase();

  if (normalized === "hs_code" || normalized === "hscode") {
    return "hs_code";
  }

  if (normalized === "product" || normalized === "product_name" || normalized === "productname") {
    return "product";
  }

  if (/^\d/.test(hsCode)) {
    return "hs_code";
  }

  return "generic";
}

function parseNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(cleanValue(value));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseInteger(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(cleanValue(value) || "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseMonthDate(value: string | undefined, index: number, kind: string): Date {
  const cleaned = cleanValue(value);

  if (!cleaned) {
    const today = new Date();
    return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  }

  const normalized = /^\d{4}-\d{2}$/.test(cleaned) ? `${cleaned}-01` : cleaned;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Row ${index + 2} in ${kind} CSV has an invalid snapshotMonth.`);
  }

  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function parseDateValue(value: string | undefined, index: number, kind: string): Date {
  const cleaned = cleanValue(value);

  if (!cleaned) {
    throw new Error(`Row ${index + 2} in ${kind} CSV is missing a date value.`);
  }

  const date = new Date(cleaned);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Row ${index + 2} in ${kind} CSV has an invalid date value.`);
  }

  return date;
}

function normalizeHsCode(value: string): string {
  return value.trim().replace(/\s+/g, "");
}

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}
