"use server";

import { redirect } from "next/navigation";

import { createQuoteForSession } from "@/lib/data/repository";
import { getPreviewSession } from "@/lib/session";

export async function submitQuoteAction(formData: FormData) {
  const session = getPreviewSession();

  if (!session || session.role === "buyer") {
    redirect("/login?role=supplier");
  }

  const rfqId = String(formData.get("rfqId") || "");

  const quote = await createQuoteForSession(session, {
    rfqId,
    price: String(formData.get("price") || "").trim(),
    currency: String(formData.get("currency") || "USD").trim(),
    priceUnit: String(formData.get("priceUnit") || "UNIT").trim(),
    moq: String(formData.get("moq") || "").trim(),
    moqUnit: String(formData.get("moqUnit") || "UNIT").trim(),
    leadTimeDays: String(formData.get("leadTimeDays") || "").trim(),
    incoterm: String(formData.get("incoterm") || "").trim(),
    paymentTerm: String(formData.get("paymentTerm") || "").trim(),
    notes: String(formData.get("notes") || "").trim()
  });

  if (!quote) {
    redirect("/dashboard?quote=error");
  }

  redirect("/dashboard?quote=created");
}
