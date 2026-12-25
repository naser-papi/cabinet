import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/site/blocks";
import { GalleryBrowser } from "@/components/site/gallery-browser";
import { getProjects, getStyles } from "@/lib/content";
import { getDictionary, isLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).gallery.title };
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);
  const styles = getStyles(locale);
  const names = new Map(styles.map((style) => [style.slug, style.title]));
  const projects = getProjects(locale).map((project) => ({
    slug: project.slug,
    title: project.title,
    excerpt: project.excerpt,
    style: project.style,
    styleTitle: project.styleLabel || names.get(project.style) || project.style,
    neighborhood: project.neighborhood,
    cover: project.cover,
    alt: project.alt,
  }));

  return (
    <div className="pb-20">
      <PageIntro title={dictionary.gallery.title} lede={dictionary.gallery.lede} />
      <div className="mx-auto mt-10 max-w-6xl px-5 md:px-8">
        <GalleryBrowser
          locale={locale}
          dict={dictionary}
          projects={projects}
          styles={styles.map((style) => ({ slug: style.slug, title: style.title }))}
        />
      </div>
    </div>
  );
}
