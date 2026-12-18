import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Frame, PageIntro } from "@/components/site/blocks";
import { Markdown } from "@/components/site/markdown";
import { getNotes, getPage } from "@/lib/content";
import { getDictionary, isLocale } from "@/lib/i18n";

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

  return (
    <article className="pb-20">
      <PageIntro eyebrow={page.eyebrow} title={page.title} lede={page.lede} />
      <div className="mx-auto mt-8 max-w-6xl px-5 md:px-8">
        <Frame src={page.image} alt={page.imageAlt} priority className="aspect-[16/10] rounded-[1.75rem]" />
        <div className="mx-auto mt-10 max-w-3xl">
          <Markdown source={page.body} />
        </div>
      </div>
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
