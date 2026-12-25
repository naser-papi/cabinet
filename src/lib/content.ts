import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { isLocale, type Locale } from "@/lib/i18n";

export type SiteDoc = {
  name: string;
  mark: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  city: string;
  lat: number;
  lng: number;
  body: string;
};

export type Stat = { value: string; label: string };

export type PageDoc = {
  eyebrow: string;
  title: string;
  lede: string;
  image: string;
  imageAlt: string;
  closeTitle: string;
  closeLede: string;
  stats: Stat[];
  body: string;
};

export type StyleDoc = {
  slug: string;
  title: string;
  order: number;
  summary: string;
  suited: string;
  watch: string;
  cover: string;
  alt: string;
  body: string;
};

export type ProjectDoc = {
  slug: string;
  title: string;
  order: number;
  style: string;
  styleLabel: string;
  neighborhood: string;
  year: string;
  materials: string[];
  excerpt: string;
  cover: string;
  alt: string;
  featured: boolean;
  body: string;
};

export type ArticleDoc = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  cover: string;
  alt: string;
  body: string;
};

export type StepDoc = {
  slug: string;
  order: number;
  title: string;
  days: string;
  body: string;
};

export type FaqDoc = {
  slug: string;
  order: number;
  question: string;
  body: string;
};

export type NoteDoc = {
  slug: string;
  name: string;
  place: string;
  body: string;
};

export type WorkshopSlide = {
  slug: string;
  order: number;
  image: string;
  alt: string;
  caption: string;
};

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function number(value: unknown, fallback = 0) {
  return typeof value === "number" ? value : fallback;
}

function flag(value: unknown) {
  return value === true;
}

function strings(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function stats(value: unknown): Stat[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    return [{ value: text(record.value), label: text(record.label) }];
  });
}

function readFile(locale: Locale, relativePath: string) {
  const file = path.join(process.cwd(), "content", locale, relativePath);
  const raw = fs.readFileSync(file, "utf8");
  return matter(raw);
}

function readCollection(locale: Locale, collection: string) {
  const folder = path.join(process.cwd(), "content", locale, collection);
  return fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(folder, file), "utf8");
      const parsed = matter(raw);
      const slug = text(parsed.data.slug, file.replace(/\.md$/, ""));
      return { data: parsed.data, body: parsed.content.trim(), slug };
    });
}

function assertLocale(locale: string): Locale {
  if (!isLocale(locale)) throw new Error(`Unknown locale: ${locale}`);
  return locale;
}

export function getSite(locale: string): SiteDoc {
  const safe = assertLocale(locale);
  const parsed = readFile(safe, "site.md");
  return {
    name: text(parsed.data.name),
    mark: text(parsed.data.mark, "Taha Decor"),
    phone: text(parsed.data.phone),
    phoneDisplay: text(parsed.data.phoneDisplay),
    whatsapp: text(parsed.data.whatsapp),
    email: text(parsed.data.email),
    address: text(parsed.data.address),
    hours: text(parsed.data.hours),
    instagram: text(parsed.data.instagram),
    city: text(parsed.data.city),
    lat: number(parsed.data.lat),
    lng: number(parsed.data.lng),
    body: parsed.content.trim(),
  };
}

export function getPage(locale: string, slug: string): PageDoc {
  const safe = assertLocale(locale);
  const parsed = readFile(safe, path.join("pages", `${slug}.md`));
  return {
    eyebrow: text(parsed.data.eyebrow),
    title: text(parsed.data.title),
    lede: text(parsed.data.lede),
    image: text(parsed.data.image),
    imageAlt: text(parsed.data.imageAlt),
    closeTitle: text(parsed.data.closeTitle),
    closeLede: text(parsed.data.closeLede),
    stats: stats(parsed.data.stats),
    body: parsed.content.trim(),
  };
}

export function getStyles(locale: string): StyleDoc[] {
  return readCollection(assertLocale(locale), "styles")
    .map(({ data, body, slug }) => ({
      slug,
      title: text(data.title),
      order: number(data.order),
      summary: text(data.summary),
      suited: text(data.suited),
      watch: text(data.watch),
      cover: text(data.cover),
      alt: text(data.alt),
      body,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getStyle(locale: string, slug: string) {
  return getStyles(locale).find((style) => style.slug === slug);
}

export function getProjects(locale: string): ProjectDoc[] {
  return readCollection(assertLocale(locale), "projects")
    .map(({ data, body, slug }) => ({
      slug,
      title: text(data.title),
      order: number(data.order),
      style: text(data.style),
      styleLabel: text(data.styleLabel),
      neighborhood: text(data.neighborhood),
      year: text(data.year),
      materials: strings(data.materials),
      excerpt: text(data.excerpt),
      cover: text(data.cover),
      alt: text(data.alt),
      featured: flag(data.featured),
      body,
    }))
    .sort((a, b) => a.order - b.order || Number(b.featured) - Number(a.featured));
}

export function getProject(locale: string, slug: string) {
  return getProjects(locale).find((project) => project.slug === slug);
}

export function getArticles(locale: string): ArticleDoc[] {
  return readCollection(assertLocale(locale), "journal")
    .map(({ data, body, slug }) => ({
      slug,
      title: text(data.title),
      excerpt: text(data.excerpt),
      date: text(data.date),
      cover: text(data.cover),
      alt: text(data.alt),
      body,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getArticle(locale: string, slug: string) {
  return getArticles(locale).find((article) => article.slug === slug);
}

export function getSteps(locale: string): StepDoc[] {
  return readCollection(assertLocale(locale), "steps")
    .map(({ data, body, slug }) => ({
      slug,
      order: number(data.order),
      title: text(data.title),
      days: text(data.days),
      body,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getFaqs(locale: string): FaqDoc[] {
  return readCollection(assertLocale(locale), "faq")
    .map(({ data, body, slug }) => ({
      slug,
      order: number(data.order),
      question: text(data.question),
      body,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getNotes(locale: string): NoteDoc[] {
  return readCollection(assertLocale(locale), "notes").map(({ data, body, slug }) => ({
    slug,
    name: text(data.name),
    place: text(data.place),
    body,
  }));
}

export function getWorkshopSlides(locale: string): WorkshopSlide[] {
  return readCollection(assertLocale(locale), "workshop")
    .map(({ data, body, slug }) => ({
      slug,
      order: number(data.order),
      image: text(data.image),
      alt: text(data.alt),
      caption: body,
    }))
    .sort((a, b) => a.order - b.order);
}
