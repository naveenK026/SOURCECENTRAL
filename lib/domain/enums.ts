export const platformRoles = ["buyer", "supplier", "distributor"] as const;
export type PlatformRole = (typeof platformRoles)[number];

export const businessCategories = [
  "Specialty Chemicals",
  "Engineering Goods",
  "Textiles",
  "Pharma",
  "Agro",
  "Other"
] as const;

export const employeeRanges = ["1-10", "11-50", "51-200", "201-500", "500+"] as const;

export const orderValueRanges = ["<$10K", "$10-50K", "$50-250K", "$250K-1M", "$1M+"] as const;

export const incoterms = ["FOB", "CIF", "EXW", "DDP", "DAP", "FCA"] as const;

export const paymentTerms = ["T/T", "L/C", "D/P", "D/A", "Advance"] as const;

export const units = ["KG", "MT", "UNIT", "LITER", "PACK"] as const;

export function resolveRole(input?: string | null): PlatformRole {
  if (input === "buyer" || input === "supplier" || input === "distributor") {
    return input;
  }

  return "buyer";
}

export function roleLabel(role: PlatformRole): string {
  switch (role) {
    case "buyer":
      return "Buyer / Importer";
    case "supplier":
      return "Manufacturer / Exporter";
    case "distributor":
      return "Distributor / Agent";
    default:
      return role;
  }
}
