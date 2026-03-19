"use server";

import { redirect } from "next/navigation";

import { registerAccount } from "@/lib/data/repository";
import { setOnboardingDraft } from "@/lib/session";
import { resolveRole } from "@/lib/domain/enums";
import { setAppSession } from "@/lib/session";

export async function startRegistration(formData: FormData) {
  const role = resolveRole(String(formData.get("role") || "buyer"));
  const fullName = String(formData.get("fullName") || "").trim();
  const legalName = String(formData.get("legalName") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const country = String(formData.get("country") || "").trim();
  const businessCategory = String(formData.get("businessCategory") || "").trim();
  const password = String(formData.get("password") || "");

  setOnboardingDraft({
    role,
    fullName,
    legalName,
    email,
    country,
    businessCategory
  });

  const session = await registerAccount({
    role,
    fullName,
    legalName,
    email,
    country,
    businessCategory,
    password
  });

  setAppSession(session);

  redirect(role === "buyer" ? "/marketplace?welcome=1" : `/profile/complete?role=${role}&otp=sent`);
}
