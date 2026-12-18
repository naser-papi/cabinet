import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/site/blocks";
import { OrderForm } from "@/components/site/order-form";
import { getSite } from "@/lib/content";
import { getDictionary, isLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).order.title };
}

export default async function OrderPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const site = getSite(locale);

  return (
    <div className="pb-20">
      <PageIntro title={dictionary.order.title} lede={dictionary.order.lede} />
      <div className="mx-auto mt-10 max-w-3xl px-5 md:px-8">
        <Suspense fallback={null}>
          <OrderForm locale={locale} dict={dictionary} whatsapp={site.whatsapp} />
        </Suspense>
      </div>
    </div>
  );
}
