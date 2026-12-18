"use client";

import { useActionState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { createOrder } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { OrderFormState } from "@/lib/order-schema";
import { materials, sizes, spaces, styles, timelines } from "@/lib/order-schema";

const initial: OrderFormState = { status: "idle" };

export function OrderForm({
  locale,
  dict,
  whatsapp,
}: {
  locale: Locale;
  dict: Dictionary;
  whatsapp: string;
}) {
  const params = useSearchParams();
  const requested = params.get("style") ?? "";
  const styleDefault = (styles as readonly string[]).includes(requested) ? requested : "unsure";
  const [state, action, pending] = useActionState(createOrder, initial);

  useEffect(() => {
    if (state.status === "success") window.scrollTo({ top: 0 });
  }, [state.status]);

  if (state.status === "success" && state.reference) {
    const message =
      locale === "fa"
        ? `سلام، درخواست ${state.reference} را ثبت کردم.`
        : `Hello, I submitted request ${state.reference}.`;
    return (
      <div className="rounded-[1.5rem] bg-primary px-6 py-8 text-primary-foreground">
        <p className="font-display text-xs tracking-[0.28em] text-[#e7d3b4]">SAKA</p>
        <h2 className="mt-3 text-3xl font-semibold">{dict.order.successTitle}</h2>
        <p className="mt-3 leading-8 text-primary-foreground/80">{dict.order.successBody}</p>
        <p className="mt-6 font-display text-4xl tracking-[0.18em]">{state.reference}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            className="inline-flex h-12 items-center justify-center rounded-full bg-background px-6 text-foreground"
            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`}
          >
            {dict.order.whatsapp}
          </a>
          <button
            type="button"
            className="inline-flex h-12 items-center justify-center rounded-full border border-primary-foreground/30 px-6"
            onClick={() => window.location.reload()}
          >
            {dict.order.another}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" />
      {state.message ? <p className="text-sm text-destructive">{state.message}</p> : null}
      <div className="grid gap-5 md:grid-cols-2">
        <Field label={dict.order.name} error={state.fieldErrors?.name}>
          <Input name="name" required autoComplete="name" />
        </Field>
        <Field label={dict.order.phone} error={state.fieldErrors?.phone}>
          <Input name="phone" required inputMode="tel" autoComplete="tel" dir="ltr" className="text-start" />
        </Field>
        <Field label={dict.order.city} error={state.fieldErrors?.city}>
          <Input name="city" required autoComplete="address-level2" />
        </Field>
        <SelectField label={dict.order.space} name="space" defaultValue="kitchen" options={spaces} labels={dict.options.space} />
        <SelectField label={dict.order.style} name="style" defaultValue={styleDefault} options={styles} labels={dict.options.style} />
        <SelectField label={dict.order.material} name="material" defaultValue="unsure" options={materials} labels={dict.options.material} />
        <SelectField label={dict.order.size} name="size" defaultValue="unknown" options={sizes} labels={dict.options.size} />
        <SelectField label={dict.order.timeline} name="timeline" defaultValue="month" options={timelines} labels={dict.options.timeline} />
      </div>
      <fieldset className="grid gap-3 rounded-2xl border border-border p-4">
        <Check name="island" label={dict.order.island} />
        <Check name="tallUnits" label={dict.order.tallUnits} />
        <Check name="stoneTop" label={dict.order.stoneTop} />
      </fieldset>
      <Field label={dict.order.notes}>
        <Textarea name="notes" placeholder={dict.order.notesPlaceholder} />
      </Field>
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? dict.order.pending : dict.order.submit}
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <Label className="mb-2 block text-muted-foreground">{label}</Label>
      {children}
      {error ? <span className="mt-1 block text-sm text-destructive">{error}</span> : null}
    </label>
  );
}

function SelectField<T extends string>({
  label,
  name,
  defaultValue,
  options,
  labels,
}: {
  label: string;
  name: string;
  defaultValue: string;
  options: readonly T[];
  labels: Record<string, string>;
}) {
  return (
    <Field label={label}>
      <select
        name={name}
        defaultValue={defaultValue}
        className="h-12 w-full rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {labels[option]}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Check({ name, label }: { name: string; label: string }) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <input name={name} type="checkbox" className="size-5 accent-[#231c16]" />
      {label}
    </label>
  );
}
