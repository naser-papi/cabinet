"use client";

import { useActionState } from "react";
import { enterStudio } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dictionary, Locale } from "@/lib/i18n";

export function StudioLogin({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [state, action, pending] = useActionState(enterStudio, {});

  return (
    <form action={action} className="mx-auto max-w-sm space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <Label htmlFor="password">{dict.studio.password}</Label>
      <Input id="password" name="password" type="password" autoComplete="current-password" required />
      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" disabled={pending}>
        {dict.studio.enter}
      </Button>
    </form>
  );
}
