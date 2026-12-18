import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Frame, PageIntro } from "@/components/site/blocks";
import { Markdown } from "@/components/site/markdown";
import { getArticle, getArticles } from "@/lib/content";
import { isLocale, locales } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getArticles(locale).map((article) => ({ locale, slug: article.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const article = getArticle(locale, slug);
  if (!article) return {};
  return { title: article.title, description: article.excerpt };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const article = getArticle(locale, slug);
  if (!article) notFound();

  return (
    <article className="pb-20">
      <PageIntro eyebrow={article.date} title={article.title} lede={article.excerpt} />
      <div className="mx-auto mt-8 max-w-3xl px-5 md:px-8">
        <Frame
          src={article.cover}
          alt={article.alt}
          priority
          className="aspect-[16/10] rounded-[1.75rem]"
          sizes="(min-width: 768px) 48rem, 100vw"
        />
        <div className="mt-10">
          <Markdown source={article.body} />
        </div>
      </div>
    </article>
  );
}
