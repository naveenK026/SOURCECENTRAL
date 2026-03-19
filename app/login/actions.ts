"use server";

import { redirect } from "next/navigation";

import { authenticateAccount } from "@/lib/data/repository";
import { resolveRole } from "@/lib/domain/enums";
import { clearPreviewSession, setAppSession } from "@/lib/session";

export async function startLogin(formData: FormData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const role = resolveRole(String(formData.get("role") || "buyer"));

  const session = await authenticateAccount({
    email,
    password,
    role
  });

  if (!session) {
    clearPreviewSession();
    redirect(`/login?error=invalid&role=${role}`);
  }

  setAppSession(session);

  redirect(role === "buyer" ? "/marketplace" : `/profile/complete?role=${role}`);
}
