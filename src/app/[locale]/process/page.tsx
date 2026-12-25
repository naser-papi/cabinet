import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Frame, PageIntro, SectionHeading } from "@/components/site/blocks";
import { ImageCarousel } from "@/components/site/image-carousel";
import { Markdown } from "@/components/site/markdown";
import { getPage, getSteps, getWorkshopSlides } from "@/lib/content";
import { direction, getDictionary, isLocale, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getPage(locale, "process").title };
}

export default async function ProcessPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const page = getPage(locale, "process");
  const steps = getSteps(locale);
  const slides = getWorkshopSlides(locale);

  return (
    <article className="pb-20">
      <PageIntro eyebrow={page.eyebrow} title={page.title} lede={page.lede} />
      <div className="mx-auto mt-8 max-w-6xl px-5 md:px-8">
        <Frame src={page.image} alt={page.imageAlt} className="aspect-[16/10] rounded-[1.75rem]" priority />
        <ol className="mt-12 grid gap-8 md:grid-cols-2">
          {steps.map((step) => (
            <li key={step.slug} className="rounded-3xl bg-card p-6">
              <p dir="ltr" className="font-display text-4xl text-brass">
                {String(step.order).padStart(2, "0")}
              </p>
              <h2 className="mt-3 text-2xl font-semibold">{step.title}</h2>
              <p className="mt-1 text-sm text-brass">{step.days}</p>
              <p className="mt-4 leading-8 text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
        <section className="mt-16">
          <SectionHeading title={dictionary.sections.workshop} lede={dictionary.sections.workshopLede} />
          <div className="mt-8">
            <ImageCarousel
              slides={slides.map((slide) => ({
                src: slide.image,
                alt: slide.alt,
                caption: slide.caption,
              }))}
              label={dictionary.carousel.label}
              previousLabel={dictionary.carousel.previous}
              nextLabel={dictionary.carousel.next}
              dir={direction(locale)}
            />
          </div>
        </section>
        <div className="mx-auto mt-12 max-w-3xl">
          <Markdown source={page.body} />
          <Link href={localize(locale, "order")} className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
            {dictionary.nav.order}
          </Link>
        </div>
      </div>
    </article>
  );
}
