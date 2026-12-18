import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Frame, PageIntro } from "@/components/site/blocks";
import { Markdown } from "@/components/site/markdown";
import { getStyle, getStyles } from "@/lib/content";
import { getDictionary, isLocale, locales, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getStyles(locale).map((style) => ({ locale, slug: style.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const style = getStyle(locale, slug);
  if (!style) return {};
  return { title: style.title, description: style.summary };
}

export default async function StylePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const style = getStyle(locale, slug);
  if (!style) notFound();
  const dictionary = getDictionary(locale);

  return (
    <article className="pb-20">
      <PageIntro eyebrow={dictionary.nav.styles} title={style.title} lede={style.summary} />
      <div className="mx-auto mt-8 max-w-6xl px-5 md:px-8">
        <Frame
          src={style.cover}
          alt={style.alt}
          priority
          className="aspect-[4/5] rounded-[1.75rem] sm:aspect-[16/9]"
          sizes="(min-width: 768px) 70vw, 100vw"
        />
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl bg-card p-6">
            <h2 className="text-sm text-brass">{dictionary.stylesPage.suited}</h2>
            <p className="mt-3 leading-8">{style.suited}</p>
          </div>
          <div className="rounded-3xl bg-card p-6">
            <h2 className="text-sm text-brass">{dictionary.stylesPage.watch}</h2>
            <p className="mt-3 leading-8">{style.watch}</p>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          <Markdown source={style.body} />
          <Link
            href={localize(locale, `order?style=${style.slug}`)}
            className={cn(buttonVariants({ size: "lg" }), "mt-10")}
          >
            {dictionary.nav.order}
          </Link>
        </div>
      </div>
    </article>
  );
}
