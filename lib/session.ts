import { cookies } from "next/headers";

import type { AppSession } from "@/lib/data/types";
import type { OnboardingDraft, SupplierProfileDraft } from "@/lib/domain/profile";

const ONBOARDING_COOKIE = "sourcecentral_onboarding";
const PREVIEW_SESSION_COOKIE = "sourcecentral_preview_session";
const SUPPLIER_PROFILE_COOKIE = "sourcecentral_supplier_profile";

function encodePayload(payload: unknown): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodePayload<T>(value?: string): T | null {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function setOnboardingDraft(payload: OnboardingDraft): void {
  cookies().set(ONBOARDING_COOKIE, encodePayload(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24
  });
}

export function getOnboardingDraft(): OnboardingDraft | null {
  return decodePayload<OnboardingDraft>(cookies().get(ONBOARDING_COOKIE)?.value);
}

export function setPreviewSession(payload: { email: string; role: string }): void {
  cookies().set(PREVIEW_SESSION_COOKIE, encodePayload(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24
  });
}

export function setAppSession(payload: AppSession): void {
  cookies().set(PREVIEW_SESSION_COOKIE, encodePayload(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export function getPreviewSession(): AppSession | null {
  return decodePayload<AppSession>(cookies().get(PREVIEW_SESSION_COOKIE)?.value);
}

export function clearPreviewSession(): void {
  cookies().delete(PREVIEW_SESSION_COOKIE);
}

export function setSupplierProfileDraft(payload: SupplierProfileDraft): void {
  cookies().set(SUPPLIER_PROFILE_COOKIE, encodePayload(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24
  });
}

export function getSupplierProfileDraft(): SupplierProfileDraft | null {
  return decodePayload<SupplierProfileDraft>(cookies().get(SUPPLIER_PROFILE_COOKIE)?.value);
}
