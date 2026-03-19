"use server";

import { redirect } from "next/navigation";

import {
  saveProductPediaBriefForSession,
  saveProductPediaShortlistForSession
} from "@/lib/data/repository";
import { getPreviewSession } from "@/lib/session";

export async function saveProductPediaBriefAction(formData: FormData) {
  const session = getPreviewSession();
  const query = String(formData.get("query") || "");

  if (!session || session.role !== "buyer") {
    redirect("/login?role=buyer");
  }

  await saveProductPediaBriefForSession(session, {
    query,
    normalizedQuery: String(formData.get("normalizedQuery") || ""),
    productName: String(formData.get("productName") || ""),
    hsCode: String(formData.get("hsCode") || "") || undefined,
    intelligenceMode: String(formData.get("intelligenceMode") || "exploratory") as
      | "seeded_trade_brief"
      | "marketplace_match"
      | "exploratory",
    confidenceLabel: String(formData.get("confidenceLabel") || "") || undefined,
    summary: String(formData.get("summary") || ""),
    supplierMatchCount: Number(formData.get("supplierMatchCount") || 0)
  });

  redirect(`/productpedia?q=${encodeURIComponent(query)}&saved=brief`);
}

export async function saveProductPediaShortlistAction(formData: FormData) {
  const session = getPreviewSession();
  const query = String(formData.get("query") || "");

  if (!session || session.role !== "buyer") {
    redirect("/login?role=buyer");
  }

  await saveProductPediaShortlistForSession(session, {
    listingId: String(formData.get("listingId") || ""),
    title: String(formData.get("title") || ""),
    supplierName: String(formData.get("supplierName") || ""),
    hsCode: String(formData.get("hsCode") || "") || undefined,
    verificationTier: String(formData.get("verificationTier") || "") || undefined,
    priceLabel: String(formData.get("priceLabel") || "") || undefined,
    leadTimeLabel: String(formData.get("leadTimeLabel") || "") || undefined,
    marketplaceHref: String(formData.get("marketplaceHref") || "/marketplace")
  });

  redirect(`/productpedia?q=${encodeURIComponent(query)}&saved=shortlist`);
}
