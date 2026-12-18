import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const STUDIO_COOKIE = "saka_studio";

export function studioPassword() {
  return process.env.ADMIN_PASSWORD ?? "";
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
