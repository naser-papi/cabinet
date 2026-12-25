import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Frame, PageIntro, SectionHeading } from "@/components/site/blocks";
import { ImageCarousel } from "@/components/site/image-carousel";
import { Markdown } from "@/components/site/markdown";
import { getNotes, getPage, getWorkshopSlides } from "@/lib/content";
import { direction, getDictionary, isLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getPage(locale, "about").title };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const page = getPage(locale, "about");
  const notes = getNotes(locale);
  const slides = getWorkshopSlides(locale);

  return (
    <article className="pb-20">
      <PageIntro eyebrow={page.eyebrow} title={page.title} lede={page.lede} />
      <div className="mx-auto mt-8 max-w-6xl px-5 md:px-8">
        <Frame
          src={page.image}
          alt={page.imageAlt}
          priority
          className="aspect-[16/10] rounded-[1.75rem]"
          sizes="(min-width: 768px) 70vw, 100vw"
        />
        <div className="mx-auto mt-10 max-w-3xl">
          <Markdown source={page.body} />
        </div>
      </div>
      <section className="mx-auto mt-16 max-w-6xl px-5 md:px-8">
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
      <section className="mx-auto mt-16 max-w-6xl px-5 md:px-8">
        <h2 className="text-2xl font-semibold">{dictionary.sections.notes}</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {notes.map((note) => (
            <li key={note.slug} className="rounded-3xl bg-card p-5">
              <p className="leading-8">«{note.body}»</p>
              <p className="mt-4 text-sm text-muted-foreground">
                {note.name}
                <span className="px-2">·</span>
                {note.place}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
