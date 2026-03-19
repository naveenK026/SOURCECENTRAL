import type { PlatformRole } from "@/lib/domain/enums";

export type OnboardingDraft = {
  role: PlatformRole;
  fullName: string;
  legalName: string;
  email: string;
  country: string;
  businessCategory: string;
};

export type SupplierProfileDraft = {
  yearEstablished?: string;
  employeeRange?: string;
  exportExperience?: string;
  primaryCategory?: string;
  hsCode?: string;
  minimumOrderQuantity?: string;
  moqUnit?: string;
  leadTimeDays?: string;
  incoterm?: string;
  paymentTerm?: string;
  publicContact?: string;
};

export function computeSupplierCompleteness(profile: SupplierProfileDraft): number {
  const checks = [
    profile.yearEstablished,
    profile.employeeRange,
    profile.exportExperience,
    profile.primaryCategory,
    profile.hsCode,
    profile.minimumOrderQuantity,
    profile.moqUnit,
    profile.leadTimeDays,
    profile.incoterm,
    profile.paymentTerm,
    profile.publicContact
  ];

  const completed = checks.filter((value) => Boolean(value && value.trim().length > 0)).length;
  return Math.round((completed / checks.length) * 100);
}

export function isSupplierFlow(role: PlatformRole): boolean {
  return role === "supplier" || role === "distributor";
}

export function verificationStage(score: number): string {
  if (score >= 80) {
    return "Verified-ready";
  }

  if (score >= 40) {
    return "Basic-ready";
  }

  return "Draft";
}
