import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { PageIntro, SectionHeading } from "@/components/site/blocks";
import { Markdown } from "@/components/site/markdown";
import { WorkshopMap } from "@/components/site/workshop-map";
import { getPage, getSite } from "@/lib/content";
import { getDictionary, isLocale, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getPage(locale, "contact").title };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const page = getPage(locale, "contact");
  const site = getSite(locale);
  const mapsHref =
    site.lat && site.lng
      ? `https://www.google.com/maps/search/?api=1&query=${site.lat},${site.lng}`
      : "";
  const rows = [
    [dictionary.contact.phone, site.phoneDisplay, `tel:${site.phone}`],
    [dictionary.contact.email, site.email, `mailto:${site.email}`],
    [dictionary.contact.address, site.address, mapsHref],
    [dictionary.contact.hours, site.hours, ""],
    [dictionary.contact.instagram, site.instagram, `https://instagram.com/${site.instagram}`],
  ] as const;

  return (
    <article className="pb-20">
      <PageIntro eyebrow={page.eyebrow} title={page.title} lede={page.lede} />
      <div className="mx-auto mt-10 grid max-w-6xl gap-10 px-5 md:grid-cols-2 md:px-8">
        <dl className="divide-y divide-border rounded-3xl bg-card">
          {rows.map(([label, value, href]) => (
            <div key={label} className="px-5 py-4">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-lg">
                {href ? (
                  <a
                    href={href}
                    className="hover:text-brass"
                    {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {value}
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div>
          <Markdown source={page.body} />
          <p className="mt-4 text-sm text-muted-foreground">{dictionary.contact.visit}</p>
          <Link href={localize(locale, "order")} className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
            {dictionary.nav.order}
          </Link>
        </div>
      </div>
      {site.lat && site.lng ? (
        <section className="mx-auto mt-16 max-w-6xl px-5 md:px-8">
          <SectionHeading title={dictionary.contact.map} lede={dictionary.contact.mapLede} />
          <div className="mt-8">
            <WorkshopMap
              lat={site.lat}
              lng={site.lng}
              locale={locale}
              title={dictionary.contact.mapTitle}
              openLabel={dictionary.contact.openMap}
            />
          </div>
        </section>
      ) : null}
    </article>
  );
}
