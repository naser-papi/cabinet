import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Frame } from "@/components/site/blocks";
import { Markdown } from "@/components/site/markdown";
import { getProject, getProjects, getStyles } from "@/lib/content";
import { getDictionary, isLocale, locales, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getProjects(locale).map((project) => ({ locale, slug: project.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const project = getProject(locale, slug);
  if (!project) return {};
  return { title: project.title, description: project.excerpt };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = getProject(locale, slug);
  if (!project) notFound();
  const dictionary = getDictionary(locale);
  const styles = getStyles(locale);
  const style = styles.find((item) => item.slug === project.style);
  const related = getProjects(locale)
    .filter((item) => item.style === project.style && item.slug !== project.slug)
    .slice(0, 2);

  return (
    <article className="pb-20">
      <header className="mx-auto max-w-6xl px-5 pt-8 md:px-8">
        <Frame
          src={project.cover}
          alt={project.alt}
          priority
          className="aspect-[4/5] rounded-[1.75rem] sm:aspect-[16/10]"
          sizes="(min-width: 768px) 70vw, 100vw"
        />
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.styleLabel || style ? <Badge>{project.styleLabel || style?.title}</Badge> : null}
          <span className="text-sm text-muted-foreground">{project.neighborhood}</span>
          <span className="text-sm text-muted-foreground">{project.year}</span>
        </div>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-snug md:text-5xl">{project.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{project.excerpt}</p>
      </header>
      <div className="mx-auto mt-10 grid max-w-6xl gap-10 px-5 md:grid-cols-[minmax(0,1fr)_16rem] md:px-8">
        <Markdown source={project.body} />
        <aside className="h-fit rounded-3xl bg-card p-5">
          <p className="text-sm text-muted-foreground">{dictionary.gallery.materials}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {project.materials.map((material) => (
              <li key={material}>{material}</li>
            ))}
          </ul>
          <Link
            href={localize(locale, `order?style=${project.style}`)}
            className={cn(buttonVariants({ size: "lg" }), "mt-6 w-full")}
          >
            {dictionary.gallery.orderThis}
          </Link>
        </aside>
      </div>
      {related.length > 0 ? (
        <section className="mx-auto mt-16 max-w-6xl px-5 md:px-8">
          <h2 className="text-2xl font-semibold">{dictionary.gallery.related}</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link href={localize(locale, `gallery/${item.slug}`)} className="group block">
                  <Frame src={item.cover} alt={item.alt} className="aspect-[4/3] rounded-[1.5rem]" />
                  <h3 className="mt-3 text-xl font-semibold group-hover:text-brass">{item.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
