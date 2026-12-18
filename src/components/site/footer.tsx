import Link from "next/link";
import { localize, type Dictionary, type Locale } from "@/lib/i18n";
import type { SiteDoc } from "@/lib/content";

export function Footer({
  locale,
  dict,
  site,
}: {
  locale: Locale;
  dict: Dictionary;
  site: SiteDoc;
}) {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3 md:px-8">
        <div>
          <p className="font-display text-sm font-semibold tracking-[0.22em] text-brass">{site.mark}</p>
          <p className="mt-3 text-2xl">{site.name}</p>
          <p className="mt-3 max-w-xs text-base leading-8 text-muted-foreground">{site.body}</p>
        </div>
        <div className="text-base leading-8">
          <p className="text-muted-foreground">{dict.contact.address}</p>
          <p>{site.address}</p>
          <p className="mt-4 text-muted-foreground">{dict.contact.hours}</p>
          <p>{site.hours}</p>
          <p className="mt-4 text-muted-foreground">{dict.contact.visit}</p>
        </div>
        <div className="text-base leading-8">
          <a className="block hover:text-brass" href={`tel:${site.phone}`}>
            {site.phoneDisplay}
          </a>
          <a className="block hover:text-brass" href={`mailto:${site.email}`}>
            {site.email}
          </a>
          <a
            className="block hover:text-brass"
            href={`https://instagram.com/${site.instagram}`}
          >
            {dict.contact.instagram}
          </a>
          <Link className="mt-4 block text-muted-foreground hover:text-brass" href={localize(locale, "studio")}>
            {dict.footer.studio}
          </Link>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-sm text-muted-foreground md:flex-row md:justify-between md:px-8">
          <p>{dict.footer.rights}</p>
          <a href="https://unsplash.com" className="hover:text-foreground">
            {dict.footer.photos}
          </a>
        </div>
      </div>
    </footer>
  );
}
