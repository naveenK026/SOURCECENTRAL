"use server";

import { redirect } from "next/navigation";

import { createRfqForSession } from "@/lib/data/repository";
import { getPreviewSession } from "@/lib/session";

export async function submitRfqAction(formData: FormData) {
  const session = getPreviewSession();

  if (!session || session.role !== "buyer") {
    redirect("/login?role=buyer");
  }

  const listingId = String(formData.get("listingId") || "");

  const rfq = await createRfqForSession(session, {
    listingId,
    quantity: String(formData.get("quantity") || "").trim(),
    quantityUnit: String(formData.get("quantityUnit") || "").trim(),
    targetPrice: String(formData.get("targetPrice") || "").trim(),
    targetPriceCurrency: String(formData.get("targetPriceCurrency") || "USD").trim(),
    deliveryDate: String(formData.get("deliveryDate") || "").trim(),
    destinationPort: String(formData.get("destinationPort") || "").trim(),
    incotermPreference: String(formData.get("incotermPreference") || "").trim(),
    certificationRequirements: String(formData.get("certificationRequirements") || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    notes: String(formData.get("notes") || "").trim()
  });

  if (!rfq) {
    redirect(`/marketplace/product/${listingId}?rfq=error`);
  }

  redirect("/dashboard?rfq=created");
}
