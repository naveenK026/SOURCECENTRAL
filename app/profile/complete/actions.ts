"use server";

import { redirect } from "next/navigation";

import { saveSupplierProfileForSession } from "@/lib/data/repository";
import { getOnboardingDraft, getPreviewSession, setSupplierProfileDraft } from "@/lib/session";

export async function saveSupplierProfile(formData: FormData) {
  const draft = {
    yearEstablished: String(formData.get("yearEstablished") || ""),
    employeeRange: String(formData.get("employeeRange") || ""),
    exportExperience: String(formData.get("exportExperience") || ""),
    primaryCategory: String(formData.get("primaryCategory") || ""),
    hsCode: String(formData.get("hsCode") || ""),
    minimumOrderQuantity: String(formData.get("minimumOrderQuantity") || ""),
    moqUnit: String(formData.get("moqUnit") || ""),
    leadTimeDays: String(formData.get("leadTimeDays") || ""),
    incoterm: String(formData.get("incoterm") || ""),
    paymentTerm: String(formData.get("paymentTerm") || ""),
    publicContact: String(formData.get("publicContact") || "")
  };

  setSupplierProfileDraft(draft);

  const session = getPreviewSession();
  const onboardingDraft = getOnboardingDraft();

  if (!session) {
    redirect("/register?role=supplier");
  }

  await saveSupplierProfileForSession(session, draft, onboardingDraft?.businessCategory);

  redirect("/profile/complete?saved=1");
}
