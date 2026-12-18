"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { direction, localize, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const links = [
  ["gallery", "work"],
  ["styles", "styles"],
  ["process", "process"],
  ["journal", "journal"],
  ["about", "about"],
  ["contact", "contact"],
] as const;

function NavLinks({
  locale,
  dict,
  pathname,
  onNavigate,
}: {
  locale: Locale;
  dict: Dictionary;
  pathname: string;
  onNavigate?: boolean;
}) {
  return (
    <>
      {links.map(([path, key]) => {
        const href = localize(locale, path);
        const active = pathname === href || pathname.startsWith(`${href}/`);
        const className = cn(
          "text-base font-medium transition-colors hover:text-brass",
          active ? "text-foreground" : "text-muted-foreground",
        );
        if (onNavigate) {
          return (
            <SheetClose asChild key={path}>
              <Link href={href} className={className} aria-current={active ? "page" : undefined}>
                {dict.nav[key]}
              </Link>
            </SheetClose>
          );
        }
        return (
          <Link
            key={path}
            href={href}
            className={className}
            aria-current={active ? "page" : undefined}
          >
            {dict.nav[key]}
          </Link>
        );
      })}
    </>
  );
}

export function Header({
  locale,
  dict,
  name,
}: {
  locale: Locale;
  dict: Dictionary;
  name: string;
}) {
  const pathname = usePathname();
  const rest = pathname.replace(/^\/(fa|en)/, "");

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href={localize(locale)} className="min-w-0">
          <span className="block font-display text-sm font-semibold tracking-[0.22em] text-brass">
            SAKA
          </span>
          <span className="block truncate text-base font-semibold">{name}</span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label={dict.nav.menu}>
          <NavLinks locale={locale} dict={dict} pathname={pathname} />
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full border border-border p-0.5 text-sm" aria-label={dict.a11y.language}>
            {(["fa", "en"] as const).map((item) => (
              <Link
                key={item}
                href={`/${item}${rest}`}
                hrefLang={item}
                className={cn(
                  "rounded-full px-2.5 py-1",
                  item === locale ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {item === "fa" ? "فا" : "EN"}
              </Link>
            ))}
          </div>
          <Link href={localize(locale, "order")} className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}>
            {dict.nav.order}
          </Link>
          <Sheet>
            <SheetTrigger
              className="inline-flex size-11 items-center justify-center rounded-full border border-border lg:hidden"
              aria-label={dict.nav.menu}
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side={direction(locale) === "rtl" ? "right" : "left"} title={dict.nav.menu}>
              <div className="flex items-center justify-between">
                <p className="font-display text-xs tracking-[0.28em] text-brass">SAKA</p>
                <SheetClose className="rounded-full border border-border px-3 py-1.5 text-sm">
                  {dict.nav.close}
                </SheetClose>
              </div>
              <nav className="mt-8 flex flex-col gap-4 text-lg">
                <NavLinks locale={locale} dict={dict} pathname={pathname} onNavigate />
              </nav>
              <SheetClose asChild>
                <Link href={localize(locale, "order")} className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
                  {dict.nav.order}
                </Link>
              </SheetClose>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function MobileDock({
  locale,
  dict,
  phone,
}: {
  locale: Locale;
  dict: Dictionary;
  phone: string;
}) {
  return (
    <div
      className="fixed inset-x-3 z-40 md:hidden"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="grid grid-cols-2 gap-2 rounded-full border border-border bg-background/95 p-1.5 shadow-lg backdrop-blur">
        <a href={`tel:${phone}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
          {dict.nav.call}
        </a>
        <Link href={localize(locale, "order")} className={buttonVariants({ size: "lg" })}>
          {dict.nav.order}
        </Link>
      </div>
    </div>
  );
}
