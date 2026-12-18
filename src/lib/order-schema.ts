import { z } from "zod";

export const spaces = ["kitchen", "wardrobe", "both", "other"] as const;
export const styles = [
  "modern",
  "neoclassic",
  "classic",
  "highgloss",
  "membrane",
  "wardrobe",
  "unsure",
] as const;
export const materials = [
  "highgloss",
  "supermatt",
  "membrane",
  "veneer",
  "melamine",
  "unsure",
] as const;
export const sizes = ["small", "medium", "large", "unknown"] as const;
export const timelines = ["soon", "month", "flexible"] as const;
export const statuses = ["new", "called", "measuring", "done"] as const;

export const orderSchema = z.object({
  locale: z.enum(["fa", "en"]),
  name: z.string().trim().min(2).max(80),
  phone: z.string().regex(/^09\d{9}$/),
  city: z.string().trim().min(2).max(80),
  space: z.enum(spaces),
  style: z.enum(styles),
  material: z.enum(materials),
  size: z.enum(sizes),
  timeline: z.enum(timelines),
  island: z.boolean(),
  tallUnits: z.boolean(),
  stoneTop: z.boolean(),
  notes: z.string().trim().max(2000),
});

export type OrderInput = z.infer<typeof orderSchema>;

export type OrderFormState = {
  status: "idle" | "success" | "error";
  reference?: string;
  message?: string;
  fieldErrors?: Partial<Record<"name" | "phone" | "city", string>>;
};
