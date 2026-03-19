"use server";

import { redirect } from "next/navigation";

import { createListingForSession } from "@/lib/data/repository";
import { getPreviewSession } from "@/lib/session";

export async function createListingAction(formData: FormData) {
  const session = getPreviewSession();

  if (!session || session.role === "buyer") {
    redirect("/login?role=supplier");
  }

  const listing = await createListingForSession(session, {
    title: String(formData.get("title") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    category: String(formData.get("category") || "").trim(),
    hsCode: String(formData.get("hsCode") || "").trim(),
    priceMin: String(formData.get("priceMin") || "").trim(),
    priceMax: String(formData.get("priceMax") || "").trim(),
    priceCurrency: String(formData.get("priceCurrency") || "USD").trim(),
    priceUnit: String(formData.get("priceUnit") || "UNIT").trim(),
    moq: String(formData.get("moq") || "").trim(),
    moqUnit: String(formData.get("moqUnit") || "UNIT").trim(),
    leadTimeDays: String(formData.get("leadTimeDays") || "").trim(),
    incoterm: String(formData.get("incoterm") || "").trim(),
    paymentTerm: String(formData.get("paymentTerm") || "").trim(),
    availabilityStatus: String(formData.get("availabilityStatus") || "").trim(),
    exportMarkets: String(formData.get("exportMarkets") || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    portsOfShipment: String(formData.get("portsOfShipment") || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    monthlyCapacity: String(formData.get("monthlyCapacity") || "").trim(),
    monthlyCapacityUnit: String(formData.get("monthlyCapacityUnit") || "").trim(),
    imageUrl: String(formData.get("imageUrl") || "").trim()
  });

  if (!listing) {
    redirect("/marketplace/list-product?error=1");
  }

  redirect(`${listing.detailHref}?created=1`);
}
