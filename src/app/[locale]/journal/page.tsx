import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Frame, PageIntro } from "@/components/site/blocks";
import { getArticles } from "@/lib/content";
import { getDictionary, isLocale, localize } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).journalPage.title };
}

export default async function JournalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const articles = getArticles(locale);

  return (
    <div className="pb-20">
      <PageIntro title={dictionary.journalPage.title} lede={dictionary.journalPage.lede} />
      <ul className="mx-auto mt-12 grid max-w-6xl gap-10 px-5 md:px-8">
        {articles.map((article) => (
          <li key={article.slug}>
            <Link
              href={localize(locale, `journal/${article.slug}`)}
              className="group grid gap-5 md:grid-cols-[18rem_minmax(0,1fr)] md:items-center"
            >
              <Frame src={article.cover} alt={article.alt} className="aspect-[16/10] rounded-[1.4rem]" />
              <div>
                <p className="text-sm text-muted-foreground">{article.date}</p>
                <h2 className="mt-2 text-2xl font-semibold leading-snug group-hover:text-brass">
                  {article.title}
                </h2>
                <p className="mt-3 leading-8 text-muted-foreground">{article.excerpt}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
