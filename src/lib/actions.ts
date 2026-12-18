"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getDictionary, isLocale } from "@/lib/i18n";
import { isMobile, normalizePhone } from "@/lib/phone";
import {
  materials,
  orderSchema,
  sizes,
  spaces,
  statuses,
  styles,
  timelines,
  type OrderFormState,
} from "@/lib/order-schema";
import { clearLoginFailures, loginLimited, recordLoginFailure } from "@/lib/login-limit";
import { isStudioAuthed, signStudio, STUDIO_COOKIE, studioPassword } from "@/lib/studio";

function reference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let value = "SAKA-";
  for (let index = 0; index < 4; index += 1) {
    value += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return value;
}

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function checked(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

export async function createOrder(
  _previous: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const localeValue = text(formData, "locale");
  const locale = isLocale(localeValue) ? localeValue : "fa";
  const dictionary = getDictionary(locale);

  if (text(formData, "company").trim()) {
    return { status: "success", reference: reference() };
  }

  const phone = normalizePhone(text(formData, "phone"));
  const parsed = orderSchema.safeParse({
    locale,
    name: text(formData, "name"),
    phone,
    city: text(formData, "city"),
    space: text(formData, "space"),
    style: text(formData, "style"),
    material: text(formData, "material"),
    size: text(formData, "size"),
    timeline: text(formData, "timeline"),
    island: checked(formData, "island"),
    tallUnits: checked(formData, "tallUnits"),
    stoneTop: checked(formData, "stoneTop"),
    notes: text(formData, "notes"),
  });

  if (!parsed.success) {
    const fieldErrors: OrderFormState["fieldErrors"] = {};
    if (!parsed.data && text(formData, "name").trim().length < 2) {
      fieldErrors.name = dictionary.order.invalid;
    }
    if (!isMobile(phone)) fieldErrors.phone = dictionary.order.invalid;
    if (text(formData, "city").trim().length < 2) {
      fieldErrors.city = dictionary.order.invalid;
    }
    const spaceOk = (spaces as readonly string[]).includes(text(formData, "space"));
    const styleOk = (styles as readonly string[]).includes(text(formData, "style"));
    const materialOk = (materials as readonly string[]).includes(text(formData, "material"));
    const sizeOk = (sizes as readonly string[]).includes(text(formData, "size"));
    const timelineOk = (timelines as readonly string[]).includes(text(formData, "timeline"));
    if (!spaceOk || !styleOk || !materialOk || !sizeOk || !timelineOk) {
      return { status: "error", message: dictionary.order.invalid, fieldErrors };
    }
    return { status: "error", message: dictionary.order.invalid, fieldErrors };
  }

  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const code = reference();
      try {
        await prisma.cabinetOrder.create({
          data: { ...parsed.data, reference: code },
        });
        return { status: "success", reference: code };
      } catch (error) {
        const codeConflict =
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === "P2002";
        if (!codeConflict || attempt === 2) throw error;
      }
    }
  } catch {
    return { status: "error", message: dictionary.order.unavailable };
  }

  return { status: "error", message: dictionary.order.unavailable };
}

export async function enterStudio(
  _previous: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  const localeValue = text(formData, "locale");
  const locale = isLocale(localeValue) ? localeValue : "fa";
  const dictionary = getDictionary(locale);
  const password = studioPassword();
  if (!password) return { error: dictionary.studio.missing };
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const caller = forwarded || headerStore.get("x-real-ip") || "local";
  if (loginLimited(caller)) return { error: dictionary.studio.limited };
  if (text(formData, "password") !== password) {
    recordLoginFailure(caller);
    return { error: dictionary.studio.wrong };
  }
  clearLoginFailures(caller);

  const jar = await cookies();
  jar.set(STUDIO_COOKIE, signStudio(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  redirect(`/${locale}/studio`);
}

export async function leaveStudio(formData: FormData) {
  const localeValue = text(formData, "locale");
  const locale = isLocale(localeValue) ? localeValue : "fa";
  const jar = await cookies();
  jar.delete(STUDIO_COOKIE);
  redirect(`/${locale}/studio`);
}

export async function setOrderStatus(formData: FormData) {
  if (!(await isStudioAuthed())) return;
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!(statuses as readonly string[]).includes(status) || !id) return;
  await prisma.cabinetOrder.update({ where: { id }, data: { status } });
  revalidatePath("/fa/studio");
  revalidatePath("/en/studio");
}
