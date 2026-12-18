import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { PageIntro } from "@/components/site/blocks";
import { Markdown } from "@/components/site/markdown";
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
  const rows = [
    [dictionary.contact.phone, site.phoneDisplay, `tel:${site.phone}`],
    [dictionary.contact.email, site.email, `mailto:${site.email}`],
    [dictionary.contact.address, site.address, ""],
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
                  <a href={href} className="hover:text-brass">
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
    </article>
  );
}
