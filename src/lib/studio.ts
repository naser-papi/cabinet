import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const STUDIO_COOKIE = "saka_studio";

const weakPasswords = new Set(["change-me", "password", "admin", "saka", "secret"]);

export function studioPassword() {
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (process.env.NODE_ENV === "production") {
    if (password.length < 16 || weakPasswords.has(password.toLowerCase())) return "";
  }
  return password;
}

export function signStudio(password: string) {
  return createHmac("sha256", password).update("saka-studio-v1").digest("hex");
}

export async function isStudioAuthed() {
  const password = studioPassword();
  if (!password) return false;
  const jar = await cookies();
  const got = jar.get(STUDIO_COOKIE)?.value ?? "";
  const expected = signStudio(password);
  const left = Buffer.from(got);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
