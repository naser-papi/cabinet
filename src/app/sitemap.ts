import type { MetadataRoute } from "next";
import { getArticles, getProjects, getStyles } from "@/lib/content";
import { locales } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = ["", "/gallery", "/styles", "/process", "/journal", "/about", "/contact", "/order"];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of paths) {
      entries.push({ url: `${base}/${locale}${path}`, changeFrequency: "weekly", priority: path ? 0.7 : 1 });
    }
    for (const project of getProjects(locale)) {
      entries.push({ url: `${base}/${locale}/gallery/${project.slug}` });
    }
    for (const style of getStyles(locale)) {
      entries.push({ url: `${base}/${locale}/styles/${style.slug}` });
    }
    for (const article of getArticles(locale)) {
      entries.push({ url: `${base}/${locale}/journal/${article.slug}` });
    }
  }

  return entries;
}
