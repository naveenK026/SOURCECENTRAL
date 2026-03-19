"use server";

import { redirect } from "next/navigation";

import {
  importTradeIntelligenceCsvPack,
  refreshTradeIntelligenceSnapshots,
  updateListingAdminDecision,
  updateSupplierAdminDecision
} from "@/lib/data/repository";

export async function reviewSupplierAction(formData: FormData) {
  const organizationId = String(formData.get("organizationId") || "");
  const decision = String(formData.get("decision") || "") as "approve" | "basic" | "hold";

  await updateSupplierAdminDecision({
    organizationId,
    decision
  });

  redirect("/admin?supplier=updated");
}

export async function reviewListingAction(formData: FormData) {
  const listingId = String(formData.get("listingId") || "");
  const decision = String(formData.get("decision") || "") as "publish" | "pause" | "archive";

  await updateListingAdminDecision({
    listingId,
    decision
  });

  redirect("/admin?listing=updated");
}

export async function refreshIntelligenceAction() {
  await refreshTradeIntelligenceSnapshots();

  redirect("/admin?intelligence=updated");
}

export async function importIntelligenceCsvAction(formData: FormData) {
  const tradeFile = formData.get("tradeCsv");
  const tariffFile = formData.get("tariffCsv");
  const sourceLabel = String(formData.get("sourceLabel") || "").trim();
  const defaultSnapshotMonth = String(formData.get("defaultSnapshotMonth") || "").trim();
  const defaultEffectiveDate = String(formData.get("defaultEffectiveDate") || "").trim();
  const notes = String(formData.get("notes") || "").trim();

  try {
    const tradeCsvText =
      tradeFile instanceof File && tradeFile.size > 0 ? await tradeFile.text() : undefined;
    const tariffCsvText =
      tariffFile instanceof File && tariffFile.size > 0 ? await tariffFile.text() : undefined;

    await importTradeIntelligenceCsvPack({
      tradeCsvText,
      tariffCsvText,
      tradeFileName: tradeFile instanceof File && tradeFile.size > 0 ? tradeFile.name : undefined,
      tariffFileName:
        tariffFile instanceof File && tariffFile.size > 0 ? tariffFile.name : undefined,
      sourceLabel: sourceLabel || undefined,
      defaultSnapshotMonth: defaultSnapshotMonth || undefined,
      defaultEffectiveDate: defaultEffectiveDate || undefined,
      notes: notes || undefined
    });

    redirect("/admin?intelligence=imported");
  } catch {
    redirect("/admin?intelligence=error");
  }
}
