import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/site/footer";
import { Header, MobileDock } from "@/components/site/header";
import { getSite } from "@/lib/content";
import { direction, getDictionary, isLocale, locales, type Locale } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dictionary = getDictionary(locale);
  const site = getSite(locale);
  return {
    title: { default: site.name, template: `%s · ${site.mark}` },
    description: dictionary.meta.description,
    alternates: {
      languages: { fa: "/fa", en: "/en", "x-default": "/fa" },
    },
    openGraph: {
      title: site.name,
      description: dictionary.meta.description,
      locale: locale === "fa" ? "fa_IR" : "en_US",
      images: [{ url: "/images/hero.jpg", alt: site.name }],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: value } = await params;
  if (!isLocale(value)) notFound();
  const locale: Locale = value;
  const dictionary = getDictionary(locale);
  const site = getSite(locale);
  const dir = direction(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: site.name,
    telephone: site.phone,
    email: site.email,
    address: site.address,
    areaServed: site.city,
    ...(site.lat && site.lng
      ? { geo: { "@type": "GeoCoordinates", latitude: site.lat, longitude: site.lng } }
      : {}),
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(locale)};document.documentElement.dir=${JSON.stringify(dir)};`,
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:start-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {dictionary.a11y.skip}
      </a>
      <Header locale={locale} dict={dictionary} name={site.name} />
      <main id="content" className="pb-28 md:pb-0">
        {children}
      </main>
      <Footer locale={locale} dict={dictionary} site={site} />
      <MobileDock locale={locale} dict={dictionary} phone={site.phone} />
    </>
  );
}
