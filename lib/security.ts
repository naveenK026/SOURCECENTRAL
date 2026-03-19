import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

export function hashPreviewPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");

  return `${salt}:${derivedKey}`;
}

export function verifyPreviewPassword(password: string, storedHash?: string | null): boolean {
  if (!storedHash) {
    return false;
  }

  const [salt, key] = storedHash.split(":");

  if (!salt || !key) {
    return false;
  }

  const inputKey = scryptSync(password, salt, 64);
  const storedKey = Buffer.from(key, "hex");

  if (storedKey.length !== inputKey.length) {
    return false;
  }

  return timingSafeEqual(storedKey, inputKey);
}
