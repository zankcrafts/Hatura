import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "hatura_admin_session";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "";
}

function signToken(secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update("hatura-admin-authenticated-v1")
    .digest("hex");
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(getAdminPassword());
}

export function verifyAdminPasswordInput(input: string): boolean {
  const configured = getAdminPassword();
  if (!configured || !input) return false;
  const a = Buffer.from(configured);
  const b = Buffer.from(input);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createAdminSessionCookieValue(): string {
  const secret = getAdminPassword();
  return signToken(secret);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const secret = getAdminPassword();
  if (!secret) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value || "";
  if (!token) return false;
  const expected = signToken(secret);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
