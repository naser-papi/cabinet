import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Frame, PageIntro } from "@/components/site/blocks";
import { getStyles } from "@/lib/content";
import { getDictionary, isLocale, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).stylesPage.title };
}

export default async function StylesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const styles = getStyles(locale);

  return (
    <div className="pb-20">
      <PageIntro title={dictionary.stylesPage.title} lede={dictionary.stylesPage.lede} />
      <div className="mx-auto mt-10 max-w-6xl space-y-6 px-5 md:px-8">
        {styles.map((style, index) => (
          <article
            key={style.slug}
            className="grid overflow-hidden rounded-[1.75rem] bg-card md:grid-cols-12"
          >
            <Frame
              src={style.cover}
              alt={style.alt}
              className={cn("aspect-[4/3] md:col-span-7 md:aspect-auto md:min-h-112", index % 2 === 1 && "md:order-2")}
            />
            <div className="flex flex-col justify-between gap-8 bg-secondary p-6 md:col-span-5 md:p-10">
              <p dir="ltr" className="font-display text-5xl text-brass">
                {String(style.order).padStart(2, "0")}
              </p>
              <div>
                <h2 className="text-4xl md:text-5xl">{style.title}</h2>
                <p className="mt-4 text-lg leading-8">{style.summary}</p>
                <Link
                  href={localize(locale, `styles/${style.slug}`)}
                  className={cn(buttonVariants({ variant: "outline" }), "mt-8")}
                >
                  {dictionary.sections.read}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
